import type { DeclarationStatus } from "@/generated/prisma/enums";

type DeadlineMark = "DUE_SOON" | "LATE";

type MarkParams = {
  status: DeclarationStatus;
  deadlineAt: Date;
  lodgedAt: Date | null;
};

const DUE_SOON_WITHIN = 24 * 60 * 60 * 1000;

// Lodging stops the clock, so a late lodgement stays late. A rejected
// declaration is never lodged, so its deadline does not matter.
const getDeadlineMark = (
  { status, deadlineAt, lodgedAt }: MarkParams,
  now = new Date(),
): DeadlineMark | null => {
  if (status === "REJECTED") return null;

  const left = deadlineAt.getTime() - (lodgedAt ?? now).getTime();
  if (left < 0) return "LATE";
  return !lodgedAt && left <= DUE_SOON_WITHIN ? "DUE_SOON" : null;
};

export { getDeadlineMark };
export type { DeadlineMark };
