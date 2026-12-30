import type { AuditEntity, Prisma } from "@/generated/prisma/client";
import { AuditLog } from "@/models";
import { AuthUser } from "@/types/auth";

type Changes = Record<string, [Prisma.InputJsonValue | null, Prisma.InputJsonValue | null]>;

type RecordParams = {
  user: AuthUser;
  entityType: AuditEntity;
  entityId: number;
  declarationId?: number;
  action: string;
  changes?: Changes;
};

// Call inside the same transaction as the change itself
const record = async ({ user, changes, ...entry }: RecordParams) => {
  await AuditLog.create({
    data: {
      ...entry,
      changes,
      organisationId: user.organisationId,
      userId: user.id,
    },
  });
};

const AuditService = { record };

export default AuditService;
export type { Changes };
