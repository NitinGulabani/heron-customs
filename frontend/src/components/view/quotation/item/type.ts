import { Mode } from "@/enums/payment";
import { DocumentAmountSource } from "@/lib/helper";
import { QuotationItemType } from "@/types/quotation";

type ItemInformationProps = {
  items: QuotationItemType[];
  mode: Mode;
  totals: DocumentAmountSource;
  roundOff?: boolean;
  discountLabel?: string;
};

export type { ItemInformationProps };
