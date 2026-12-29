import { CalculateType, DocumentAmountSource } from "@/lib/helper";

type AmountProps = {
  type?: Exclude<CalculateType, "total" | "featureTotal" | "availableQty">;
  value?: number | string | null;
  data: DocumentAmountSource;
  format?: boolean;
  className?: string;
  roundOff?: boolean;
};

export type { AmountProps };
