import { Badge } from "@/ui";

const LOW_CONFIDENCE = 0.7;

type ConfidenceProps = {
  /** From 0 to 1. Missing when the reader did not find the value. */
  value?: number;
  isEdited?: boolean;
  isEmpty?: boolean;
};

/** Says how far a value can be trusted, and marks the ones to check. */
const Confidence = ({ value, isEdited = false, isEmpty = false }: ConfidenceProps) => {
  if (isEdited) return <Badge label="Corrected" variant="info" />;

  if (value === undefined) {
    return isEmpty ? <Badge label="Not found" /> : null;
  }

  const percent = `${Math.round(value * 100)}%`;

  return value < LOW_CONFIDENCE ? (
    <Badge label={`Check: ${percent} sure`} variant="warning" />
  ) : (
    <span className="text-xs text-muted-foreground">{percent} sure</span>
  );
};

export { Confidence };
