import { FormAction } from "@/enums/module";

import { createSchema } from "@/schema/quotation";
import { CustomerType } from "@/types/customer";

import { QuotationType } from "@/types/quotation";
import { Option } from "@/ui/input";
import { UploadRef } from "@/ui/type";

import { Control } from "react-hook-form";

import { DocumentAmountSource } from "@/lib/helper";

import z from "zod";

/*
|--------------------------------------------------------------------------
| Form Type
|--------------------------------------------------------------------------
*/

type QuotationFormType = z.infer<typeof createSchema>;

/*
|--------------------------------------------------------------------------
| Form Props
|--------------------------------------------------------------------------
*/

type QuotationFormProps = {
  action?: FormAction;
  /** When true, submit uses `quotation.copy` and drops item line ids. */
  copy?: boolean;
  close?: () => void;
  data?: QuotationType | null;
};

/*
|--------------------------------------------------------------------------
| Modal Props
|--------------------------------------------------------------------------
*/

type QuotationFormModalProps = {
  open: boolean;
  close: () => void;
  data?: QuotationType | null;
  action: FormAction;
};

/*
|--------------------------------------------------------------------------
| Item Props
|--------------------------------------------------------------------------
*/

type QuotationItemProps = {
  onUploadRef?: (ref: UploadRef | null) => void;
  onAddItem?: () => void;
  name: string;
  index: number;
  control: any;
  items?: Option[];
  taxOptions?: Option[];
  getValues: () => any;
  reset: any;
};

type QuotationItemsHeaderProps = {
  control: any;
  modeName: string;
  addable?: boolean;
  onAdd?: () => void;
  taxOptions?: Option[];
  label?: string;
};

type CustomerInfoProps = {
  customer?: CustomerType;
};

type QuotationSummaryProps = {
  data: DocumentAmountSource;
  roundOff?: boolean;
  control: Control<QuotationFormType>;
};
export type {
  QuotationFormType,
  QuotationFormProps,
  QuotationFormModalProps,
  QuotationItemProps,
  QuotationItemsHeaderProps,
  CustomerInfoProps,
  QuotationSummaryProps,
};
