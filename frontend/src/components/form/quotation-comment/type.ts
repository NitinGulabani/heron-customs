import { z } from "zod";

import { FormAction } from "@/enums/module";
import { createSchema } from "@/schema/quotation-comment";

type QuotationCommentFormType = z.infer<typeof createSchema>;

type QuotationCommentFormProps = {
  action: FormAction.CREATE;
  close: () => void;
  quotationId: number;
};

type QuotationCommentFormModalProps = {
  open: boolean;
  close: () => void;
  quotationId: number;
};

export type { QuotationCommentFormType, QuotationCommentFormProps, QuotationCommentFormModalProps };
