import { Badge } from "@/ui";
import { titleCase } from "@/lib/formatter";
import { DeclarationStatus, ReadingStatus } from "@/enums/declaration";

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

const DeclarationStatusBadge = ({ value }: { value: DeclarationStatus }) => (
  <Badge label={titleCase(value)} variant={statusVariant[value]} />
);

const ReadingStatusBadge = ({ value }: { value: ReadingStatus }) => (
  <Badge label={titleCase(value)} variant={readingVariant[value]} />
);

export { DeclarationStatusBadge, ReadingStatusBadge };
