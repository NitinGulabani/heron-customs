import { Badge } from "@/ui";
import { titleCase } from "@/lib/formatter";
import { Priority } from "@/enums/approval-rule";
import { DeadlineMark, DeclarationStatus, Decision, ReadingStatus } from "@/enums/declaration";

const statusVariant = {
  [DeclarationStatus.RECEIVED]: "info",
  [DeclarationStatus.IN_REVIEW]: "primary",
  [DeclarationStatus.RETURNED]: "warning",
  [DeclarationStatus.REJECTED]: "error",
  [DeclarationStatus.APPROVED]: "success",
  [DeclarationStatus.LODGED]: "primary",
  [DeclarationStatus.HELD]: "warning",
  [DeclarationStatus.CLEARED]: "success",
} as const;

const readingVariant = {
  [ReadingStatus.PENDING]: "default",
  [ReadingStatus.PROCESSING]: "info",
  [ReadingStatus.DONE]: "success",
  [ReadingStatus.FAILED]: "error",
} as const;

const priorityVariant = {
  [Priority.LOW]: "default",
  [Priority.NORMAL]: "info",
  [Priority.HIGH]: "warning",
  [Priority.URGENT]: "error",
} as const;

const decisionVariant = {
  [Decision.PENDING]: "default",
  [Decision.APPROVED]: "success",
  [Decision.RETURNED]: "warning",
  [Decision.REJECTED]: "error",
} as const;

const DeclarationStatusBadge = ({ value }: { value: DeclarationStatus }) => (
  <Badge label={titleCase(value)} variant={statusVariant[value]} />
);

const ReadingStatusBadge = ({ value }: { value: ReadingStatus }) => (
  <Badge label={titleCase(value)} variant={readingVariant[value]} />
);

const PriorityBadge = ({ value }: { value: Priority }) => (
  <Badge label={titleCase(value)} variant={priorityVariant[value]} />
);

const DecisionBadge = ({ value }: { value: Decision }) => (
  <Badge label={titleCase(value)} variant={decisionVariant[value]} />
);

const DeadlineMarkBadge = ({ value }: { value: DeadlineMark | null }) => {
  if (!value) return null;

  return value === DeadlineMark.LATE ? (
    <Badge label="Late" variant="error" />
  ) : (
    <Badge label="Due soon" variant="warning" />
  );
};

export {
  DeadlineMarkBadge,
  DeclarationStatusBadge,
  DecisionBadge,
  PriorityBadge,
  ReadingStatusBadge,
};
