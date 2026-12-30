import type { Prisma } from "@/generated/prisma/client";
import { requireUser } from "@/lib/helper/user.helper";
import { Conflict, Forbidden, NotFound, Validation } from "@/exceptions";
import declarationMessages from "@/messages/declaration";
import { Declaration, ReviewAssignment } from "@/models";
import { ReassignDeclarationDto } from "@/schemas/declaration";
import { AuditService, Changes } from "@/services/audit";
import { EmailService } from "@/services/email";
import { AuthUser } from "@/types/auth";
import { BaseType } from "@/types/api/service";
import { findEligibleApprovers, findSubmitterIds, hasApproverRole } from "./approvers";
import { changeDeclaration } from "./change";
import DeclarationService from "./declaration.service";
import { askForApproval, tellRejected, tellReturned } from "./notifications";
import { decidableDeclarations, visibleDeclarations } from "./visibility";

const { review: messages } = declarationMessages;

const reviewQuery = {
  importer: { select: { name: true } },
  submittedBy: { select: { email: true, role: true, isActive: true } },
  reviews: { include: { user: { select: { id: true, name: true } } } },
} satisfies Prisma.DeclarationInclude;

const findInReview = async (id: number, condition: Prisma.DeclarationWhereInput) => {
  const saved = await Declaration.findFirst({
    where: { AND: [condition, { id }] },
    include: reviewQuery,
  });

  if (!saved) throw new NotFound(declarationMessages.notFound);
  if (saved.status !== "IN_REVIEW") throw new Conflict(messages.state);

  return { ...saved, reviews: saved.reviews.filter(({ round }) => round === saved.reviewRound) };
};

type InReview = Awaited<ReturnType<typeof findInReview>>;

const audit = (user: AuthUser, id: number, action: string, changes: Changes) => {
  return AuditService.record({
    user,
    entityType: "DECLARATION",
    entityId: id,
    declarationId: id,
    action,
    changes,
  });
};

// Returns the person's own pending review, or explains why they cannot decide
const requireOwnReview = async (saved: InReview, actor: AuthUser, version: number) => {
  const submitterIds = await findSubmitterIds(saved.organisationId, saved.id);
  if (saved.submittedById === actor.id || submitterIds.includes(actor.id)) {
    throw new Forbidden(messages.ownDeclaration);
  }

  const own = saved.reviews.find(({ userId }) => userId === actor.id);
  if (!own || !hasApproverRole(actor.role, saved.approverGroup)) {
    throw new Forbidden(messages.notAssigned);
  }
  if (own.decision !== "PENDING") throw new Conflict(messages.decided);
  if (saved.version !== version) throw new Conflict(declarationMessages.changed);

  return own;
};

type DecideParams = BaseType & { id: number; version: number };
type Decide = (saved: InReview, reviewId: number, actor: AuthUser) => Promise<number[]>;

const decide = async ({ id, version, user }: DecideParams, save: Decide) => {
  const actor = requireUser(user);

  const emailIds = await changeDeclaration(id, actor.organisationId, async () => {
    const saved = await findInReview(id, decidableDeclarations(actor));
    const own = await requireOwnReview(saved, actor, version);
    return save(saved, own.id, actor);
  });

  await EmailService.queue(emailIds);

  return DeclarationService.detail({ id, user });
};

const approve = async ({ comment, ...params }: DecideParams & { comment: string | null }) => {
  return decide(params, async (saved, reviewId, actor) => {
    const { id, status } = saved;
    const before = saved.reviews.filter(({ decision }) => decision === "APPROVED").length;
    const isLast = before + 1 >= (saved.requiredApprovals ?? 1);

    await ReviewAssignment.update({
      where: { id: reviewId },
      data: { decision: "APPROVED", comment, decidedAt: new Date() },
    });
    await Declaration.update({
      where: { id },
      data: { status: isLast ? "APPROVED" : status, version: { increment: 1 } },
    });
    await audit(actor, id, "approved", {
      approvals: [before, before + 1],
      ...(isLast ? { status: [status, "APPROVED"] } : {}),
      ...(comment ? { comment: [null, comment] } : {}),
    });

    return [];
  });
};

const returnToSender = async ({ comment, ...params }: DecideParams & { comment: string }) => {
  return decide(params, async (saved, reviewId, actor) => {
    const { id, status } = saved;

    await ReviewAssignment.update({
      where: { id: reviewId },
      data: { decision: "RETURNED", comment, decidedAt: new Date() },
    });
    await Declaration.update({
      where: { id },
      data: { status: "RETURNED", version: { increment: 1 } },
    });
    await audit(actor, id, "returned", {
      status: [status, "RETURNED"],
      comment: [null, comment],
    });

    return tellReturned(saved, saved.submittedBy, { by: actor.name, comment });
  });
};

const reject = async ({ reason, ...params }: DecideParams & { reason: string }) => {
  return decide(params, async (saved, reviewId, actor) => {
    const { id, status } = saved;

    await ReviewAssignment.update({
      where: { id: reviewId },
      data: { decision: "REJECTED", comment: reason, decidedAt: new Date() },
    });
    await Declaration.update({
      where: { id },
      data: { status: "REJECTED", rejectReason: reason, version: { increment: 1 } },
    });
    await audit(actor, id, "rejected", {
      status: [status, "REJECTED"],
      comment: [null, reason],
    });

    return tellRejected(saved, saved.submittedBy, { by: actor.name, reason });
  });
};

// Who could take over a pending approval: the same kind of approver that the
// rule asked for, without people who submitted it or have already approved it
const findReplacements = async (saved: InReview) => {
  const { id, organisationId } = saved;
  const decided = saved.reviews.filter(({ decision }) => decision !== "PENDING");

  return findEligibleApprovers({
    organisationId,
    group: saved.approverGroup ?? "ALL_BROKERS",
    excludedIds: [
      ...(saved.submittedById ? [saved.submittedById] : []),
      ...(await findSubmitterIds(organisationId, id)),
      ...decided.map(({ userId }) => userId),
    ],
  });
};

const approvers = async ({ id, user }: BaseType & { id: number }) => {
  const saved = await findInReview(id, visibleDeclarations(requireUser(user)));
  const people = await findReplacements(saved);

  return people.map(({ email: _email, ...person }) => person);
};

const reassign = async ({
  id,
  version,
  fromUserId,
  toUserId,
  user,
}: BaseType & { id: number } & ReassignDeclarationDto) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  const emailIds = await changeDeclaration(id, organisationId, async () => {
    const saved = await findInReview(id, visibleDeclarations(actor));
    if (saved.version !== version) throw new Conflict(declarationMessages.changed);

    const from = saved.reviews.find(({ userId }) => userId === fromUserId);
    if (from?.decision !== "PENDING") throw new Conflict(messages.notPending);

    const to = (await findReplacements(saved)).find((person) => person.id === toUserId);
    if (!to || toUserId === fromUserId) throw new Validation({ toUserId: messages.notEligible });

    const isAlreadyAsked = saved.reviews.some(({ userId }) => userId === toUserId);

    if (isAlreadyAsked) {
      // One person counts once, so the others must still be enough
      if (saved.reviews.length - 1 < (saved.requiredApprovals ?? 1)) {
        throw new Validation({ toUserId: messages.tooFew });
      }
      await ReviewAssignment.delete({ where: { id: from.id } });
    } else {
      await ReviewAssignment.update({ where: { id: from.id }, data: { userId: toUserId } });
    }

    await Declaration.update({ where: { id }, data: { version: { increment: 1 } } });
    await audit(actor, id, "reassigned", { approver: [from.user.name, to.name] });

    return isAlreadyAsked ? [] : askForApproval(saved, [to], saved.priority ?? "NORMAL");
  });

  await EmailService.queue(emailIds);

  return DeclarationService.detail({ id, user });
};

const DeclarationDecisionService = { approve, returnToSender, reject, approvers, reassign };

export default DeclarationDecisionService;
