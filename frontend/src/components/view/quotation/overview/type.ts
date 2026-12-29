type QuotationOverviewProps = {
  quotationNumber: string;
  quotationDate: Date | string;
  lastUpdated?: Date | string;
  mode: string;
  quotationId: number | string;

  onEdit: () => void;
  onCopy: () => void;
  onConvertToInvoice: () => void;
  convertLoading?: boolean;
  onWhatsapp: () => void;
  whatsappLoading?: boolean;
  onPrint: () => void;
  printLoading?: boolean;
};

export type { QuotationOverviewProps };
