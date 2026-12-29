import { DownloadType } from "@/hooks/download";

import { DownloadFile } from "./type";

const renderers: Record<DownloadType, (data: never) => Promise<DownloadFile>> = {
  quotation: async (data) => {
    const { renderQuotationPdf } = await import("@/components/template/quotation");
    const quotation = data as { quotationNumber?: string };
    const blob = await renderQuotationPdf(data);

    return {
      blob,
      name: `Quotation-${quotation.quotationNumber || "document"}.pdf`,
    };
  },
  invoice: async (data) => {
    const { renderInvoicePdf } = await import("@/components/template/invoice");
    const invoice = data as { invoiceNumber?: string };
    const blob = await renderInvoicePdf(data);

    return {
      blob,
      name: `Invoice-${invoice.invoiceNumber || "document"}.pdf`,
    };
  },
};

const renderDocument = (type: DownloadType, data: unknown) => {
  return renderers[type](data as never);
};

export { renderDocument };
