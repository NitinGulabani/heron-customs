import { z } from "zod";
import { AuditEntity } from "@/generated/prisma/enums";
import auditMessages from "@/messages/audit";
import { DAY_RANGE_ERROR, dayRangeFields, isDayRange } from "@/schemas/shared";

const filterId = z.coerce.number().int().min(1).optional();

// The time and id of the last entry of a page
const cursorSchema = z
  .string()
  .regex(/^\d{1,13}-\d{1,10}$/, auditMessages.cursor)
  .transform((value) => {
    const [time, id] = value.split("-").map(Number);
    return { createdAt: new Date(time), id };
  });

const listSchema = z
  .object({
    ...dayRangeFields,
    entityType: z.enum(AuditEntity).optional(),
    declarationId: filterId,
    userId: filterId,
    apiKeyId: filterId,
    cursor: cursorSchema.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict()
  .refine(isDayRange, DAY_RANGE_ERROR);

type ListAuditDto = z.infer<typeof listSchema>;

export { listSchema };
export type { ListAuditDto };
