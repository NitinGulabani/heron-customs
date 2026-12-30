import type { ApproverGroup, Priority, Prisma } from "@/generated/prisma/client";
import { matchesRule, RuleFacts } from "@/lib/approval";
import { requireUser } from "@/lib/helper/user.helper";
import { add, compare, fitsColumn, multiply } from "@/lib/invoice/decimal";
import { Conflict, NotFound, Validation } from "@/exceptions";
import declarationMessages from "@/messages/declaration";
import { Declaration, ExchangeRate, ReviewAssignment } from "@/models";
import { ApprovalRuleRepository } from "@/repositories/approval-rule";
import { OrganisationRepository } from "@/repositories/organisation";
import { conditionsSchema } from "@/schemas/approval-rule";
import { AuditService } from "@/services/audit";
import { EmailService } from "@/services/email";
import { BaseType } from "@/types/api/service";
import { findEligibleApprovers, findSubmitterIds } from "./approvers";
import { changeDeclaration } from "./change";
import DeclarationService from "./declaration.service";
import { isEditable } from "./editing";
import { askForApproval, tellRejected } from "./notifications";
import { visibleDeclarations } from "./visibility";

const { submit: messages } = declarationMessages;

type SavedDeclaration = Prisma.DeclarationGetPayload<{
  include: { lines: true; importer: { select: { name: true } } };
}>;

type Outcome =
  | { type: "REJECT"; ruleId: number; ruleName: string; reason: string }
  | {
      type: "REVIEW";
      ruleId: number | null;
      ruleName: string | null;
      required: number;
      group: ApproverGroup;
      userIds?: number[];
      priority: Priority;
    };

// Shows every problem at once, with the message of each next to its field
const refuse = (errors: Record<string, string>) => {
  return new Validation(errors, `${Object.values(errors).join(". ")}.`.replace(/\.\.$/, "."));
};

// Returns the values that a submitted declaration always has
const checkValues = (saved: SavedDeclaration) => {
  const errors: Record<string, string> = {};
  const { exporterName, invoiceNumber, invoiceDate, currency, totalValue } = saved;
  const { grossWeightKg, originCountry } = saved;

  if (!exporterName) errors.exporterName = messages.exporterName;
  if (!invoiceNumber) errors.invoiceNumber = messages.invoiceNumber;
  if (!invoiceDate) errors.invoiceDate = messages.invoiceDate;
  if (!currency) errors.currency = messages.currency;
  if (!totalValue) errors.totalValue = messages.totalValue;
  if (!grossWeightKg) errors.grossWeightKg = messages.grossWeightKg;
  if (!originCountry) errors.originCountry = messages.originCountry;
  if (!saved.lines.length) errors.lines = messages.noLines;

  saved.lines.forEach((line, index) => {
    const number = index + 1;
    if (!line.hsCode) errors[`lines.${index}.hsCode`] = messages.lineCode(number);
    // Without it, the total net weight could not be checked
    if (!line.netWeightKg) errors[`lines.${index}.netWeightKg`] = messages.lineWeight(number);
    if (!line.confirmed) errors[`lines.${index}.confirmed`] = messages.lineConfirmed(number);
  });

  const net = add(saved.lines.flatMap(({ netWeightKg }) => netWeightKg?.toFixed(3) ?? []), 3);
  const gross = grossWeightKg?.toFixed(3);

  if (gross && compare(net, gross) > 0) {
    errors.grossWeightKg = messages.tooHeavy(net, gross);
  }

  if (Object.keys(errors).length || !invoiceDate || !currency || !totalValue || !gross || !originCountry) {
    throw refuse(errors);
  }

  return { invoiceDate, currency, totalValue: totalValue.toFixed(2), gross, originCountry };
};

type ConvertParams = {
  organisationId: number;
  currency: string;
  invoiceDate: Date;
  totalValue: string;
};

const convert = async ({ organisationId, currency, invoiceDate, totalValue }: ConvertParams) => {
  const { baseCurrency } = await OrganisationRepository.findSettings(organisationId);
  if (currency === baseCurrency) {
    return { baseCurrency, exchangeRate: "1", baseValue: totalValue };
  }

  const month = invoiceDate.toISOString().slice(0, 7);
  const saved = await ExchangeRate.findUnique({
    where: { organisationId_currency_month: { organisationId, currency, month } },
  });

  if (!saved) {
    const name = new Intl.DateTimeFormat("en-GB", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(invoiceDate);
    throw refuse({ currency: messages.noRate(currency, name) });
  }

  const exchangeRate = saved.rate.toFixed();
  const baseValue = multiply(totalValue, exchangeRate, 2);
  if (!fitsColumn(baseValue, 16)) throw refuse({ totalValue: messages.tooLarge });

  return { baseCurrency, exchangeRate, baseValue };
};

const toUserIds = (json: Prisma.JsonValue) => {
  return Array.isArray(json) ? json.filter((id) => typeof id === "number") : [];
};

// The first active rule that matches decides
const findOutcome = async (organisationId: number, facts: RuleFacts): Promise<Outcome> => {
  const rules = await ApprovalRuleRepository.find(organisationId, { isActive: true });
  const rule = rules.find(({ matchType, conditions }) =>
    matchesRule({ matchType, conditions: conditionsSchema.parse(conditions) }, facts),
  );

  if (!rule) {
    return {
      type: "REVIEW",
      ruleId: null,
      ruleName: null,
      required: 1,
      group: "ALL_BROKERS",
      priority: "NORMAL",
    };
  }

  const { id: ruleId, name: ruleName } = rule;
  if (rule.outcome === "AUTO_REJECT") {
    return { type: "REJECT", ruleId, ruleName, reason: rule.rejectReason ?? ruleName };
  }

  const group = rule.approverGroup ?? "ALL_BROKERS";
  return {
    type: "REVIEW",
    ruleId,
    ruleName,
    required: rule.requiredApprovals ?? 1,
    group,
    userIds: group === "NAMED_USERS" ? toUserIds(rule.approverUserIds) : undefined,
    priority: rule.priority ?? "NORMAL",
  };
};

const submit = async ({ id, version, user }: BaseType & { id: number; version: number }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  const emailIds = await changeDeclaration(id, organisationId, async () => {
    const saved = await Declaration.findFirst({
      where: { AND: [visibleDeclarations(actor), { id }] },
      include: {
        lines: { orderBy: { position: "asc" } },
        importer: { select: { name: true } },
        reviews: { where: { decision: "PENDING" }, select: { id: true } },
      },
    });

    if (!saved) throw new NotFound(declarationMessages.notFound);
    if (!isEditable(saved.status)) throw new Conflict(messages.state);
    if (saved.version !== version) throw new Conflict(declarationMessages.changed);

    const values = checkValues(saved);
    const money = await convert({ organisationId, ...values });
    const outcome = await findOutcome(organisationId, {
      baseValue: money.baseValue,
      grossWeightKg: values.gross,
      originCountry: values.originCountry,
      importerId: saved.importerId,
      hsCodes: saved.lines.flatMap(({ hsCode }) => hsCode ?? []),
    });

    const isReview = outcome.type === "REVIEW";
    const round = saved.reviewRound + 1;
    const status = isReview ? "IN_REVIEW" : "REJECTED";
    const decided = {
      ruleName: outcome.ruleName,
      requiredApprovals: isReview ? outcome.required : null,
      approverGroup: isReview ? outcome.group : null,
      priority: isReview ? outcome.priority : null,
      rejectReason: isReview ? null : outcome.reason,
    };

    const approvers = isReview
      ? await findEligibleApprovers({
          organisationId,
          group: outcome.group,
          userIds: outcome.userIds,
          excludedIds: [actor.id, ...(await findSubmitterIds(organisationId, id))],
        })
      : [];

    if (isReview && approvers.length < outcome.required) {
      const rule = outcome.ruleName ? `The rule "${outcome.ruleName}"` : "This declaration";
      throw new Conflict(messages.fewApprovers(rule, outcome.required, approvers.length));
    }

    await Declaration.update({
      where: { id },
      data: {
        ...money,
        ...decided,
        status,
        ruleId: outcome.ruleId,
        submittedById: actor.id,
        submittedAt: new Date(),
        reviewRound: round,
        version: { increment: 1 },
      },
    });

    // Nobody can answer a question from an earlier round any more. Deleting by
    // id keeps MySQL from locking the gaps where other submissions add rows,
    // which made two submissions at once fail with a deadlock.
    const unanswered = saved.reviews.map((review) => review.id);
    if (unanswered.length) {
      await ReviewAssignment.deleteMany({ where: { id: { in: unanswered } } });
    }
    await ReviewAssignment.createMany({
      data: approvers.map(({ id: userId }) => ({ organisationId, declarationId: id, userId, round })),
    });

    await AuditService.record({
      user: actor,
      entityType: "DECLARATION",
      entityId: id,
      declarationId: id,
      action: isReview ? "submitted" : "auto_rejected",
      changes: {
        status: [saved.status, status],
        exchangeRate: [saved.exchangeRate?.toFixed() ?? null, money.exchangeRate],
        baseValue: [saved.baseValue?.toFixed(2) ?? null, money.baseValue],
        ruleName: [saved.ruleName, decided.ruleName],
        requiredApprovals: [saved.requiredApprovals, decided.requiredApprovals],
        priority: [saved.priority, decided.priority],
        ...(isReview
          ? { approvers: [null, approvers.map(({ name }) => name)] }
          : { comment: [null, outcome.reason] }),
      },
    });

    return isReview
      ? askForApproval(saved, approvers, outcome.priority)
      : tellRejected(saved, actor, {
          by: `the rule "${outcome.ruleName}"`,
          reason: outcome.reason,
        });
  });

  await EmailService.queue(emailIds);

  return DeclarationService.detail({ id, user });
};

const DeclarationSubmitService = { submit };

export default DeclarationSubmitService;
