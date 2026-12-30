import type { Prisma } from "@/generated/prisma/client";
import { Conflict, NotFound } from "@/exceptions";
import declarationMessages from "@/messages/declaration";
import { Declaration, User } from "@/models";
import { isUniqueError } from "@/providers/database";
import { AuditActor, AuditService, Changes } from "@/services/audit";
import { EmailService } from "@/services/email";
import { changeDeclaration } from "./change";
import { tellHeld } from "./notifications";
import { organisationDeclarations } from "./visibility";

const { customs: messages } = declarationMessages;

// An Admin or an API key. The caller has already checked that they may do this.
type CustomsActor = AuditActor & { name: string };

// People send the version that they were looking at. Partners have no version:
// the state decides if a hold or clearance is still possible.
type CustomsParams = { id: number; version?: number; actor: CustomsActor };

const customsQuery = { importer: { select: { name: true } } } satisfies Prisma.DeclarationInclude;

type SavedDeclaration = Prisma.DeclarationGetPayload<{ include: typeof customsQuery }>;

type Step = {
  action: "lodged" | "held" | "cleared";
  data: Prisma.DeclarationUpdateInput;
  changes: Changes;
};

const isAtCustoms = ({ status }: SavedDeclaration) => status === "LODGED" || status === "HELD";

// Returns the declaration as it was before the step. Call in a locked change.
const takeStep = async (
  { id, version, actor }: CustomsParams,
  toStep: (saved: SavedDeclaration) => Step,
) => {
  const saved = await Declaration.findFirst({
    where: { AND: [organisationDeclarations(actor.organisationId), { id }] },
    include: customsQuery,
  });
  if (!saved) throw new NotFound(declarationMessages.notFound);

  const { action, data, changes } = toStep(saved);
  if (version !== undefined && saved.version !== version) throw new Conflict(declarationMessages.changed);

  await Declaration.update({ where: { id }, data: { ...data, version: { increment: 1 } } });
  await AuditService.record({
    user: actor,
    entityType: "DECLARATION",
    entityId: id,
    declarationId: id,
    action,
    changes,
  });

  return saved;
};

const lodge = async ({ lodgementNumber, ...params }: CustomsParams & { lodgementNumber: string }) => {
  try {
    await changeDeclaration(params.id, params.actor.organisationId, () =>
      takeStep(params, ({ status }) => {
        if (status !== "APPROVED") throw new Conflict(messages.notApproved);

        return {
          action: "lodged",
          data: { status: "LODGED", lodgementNumber, lodgedAt: new Date() },
          changes: { status: [status, "LODGED"], lodgementNumber: [null, lodgementNumber] },
        };
      }),
    );
  } catch (error) {
    // The database decides, so two people cannot use one number at the same time
    if (!isUniqueError(error)) throw error;
    throw new Conflict(messages.numberTaken, { lodgementNumber: messages.numberTaken });
  }
};

// A held declaration can be held again, when customs gives a new reason
const hold = async ({ reason, ...params }: CustomsParams & { reason: string }) => {
  const { actor } = params;

  const emailIds = await changeDeclaration(params.id, actor.organisationId, async () => {
    const saved = await takeStep(params, (declaration) => {
      if (!isAtCustoms(declaration)) throw new Conflict(messages.notLodged);
      const { status, holdReason } = declaration;

      return {
        action: "held",
        data: { status: "HELD", holdReason: reason, heldAt: new Date() },
        changes: {
          ...(status === "HELD" ? {} : { status: [status, "HELD"] }),
          holdReason: [holdReason, reason],
        },
      };
    });

    const admins = await User.findMany({
      where: { organisationId: actor.organisationId, role: "ADMIN", isActive: true },
      select: { email: true, role: true },
      orderBy: { id: "asc" },
    });
    return tellHeld(saved, admins, { by: actor.name, reason });
  });

  await EmailService.queue(emailIds);
};

const clear = async ({ reference, ...params }: CustomsParams & { reference: string }) => {
  await changeDeclaration(params.id, params.actor.organisationId, () =>
    takeStep(params, (declaration) => {
      if (!isAtCustoms(declaration)) throw new Conflict(messages.notLodged);

      return {
        action: "cleared",
        data: { status: "CLEARED", clearanceReference: reference, clearedAt: new Date() },
        changes: {
          status: [declaration.status, "CLEARED"],
          clearanceReference: [null, reference],
        },
      };
    }),
  );
};

const DeclarationCustomsService = { lodge, hold, clear };

export default DeclarationCustomsService;
export type { CustomsActor };
