import { pdf } from "@react-pdf/renderer";

import InvoiceDocument from "./document";
import { getMedia } from "./helper";
import { InvoicePdfData } from "./type";

const prepareInvoicePdfData = async (
  data: InvoicePdfData,
): Promise<InvoicePdfData> => {
  const accounts = data.branch?.accounts ?? [];
  const items = data.items ?? [];

  const [logo, signature, ...rest] = await Promise.all([
    getMedia(
      data.company?.logoUpload?.url,
      data.company?.logoUpload?.mimeType ?? undefined,
    ),
    getMedia(
      data.branch?.signatureUpload?.url,
      data.branch?.signatureUpload?.mimeType ?? undefined,
    ),
    ...items.map((item) =>
      getMedia(
        item.thumbnailUpload?.url,
        item.thumbnailUpload?.mimeType ?? undefined,
      ),
    ),
    ...accounts.map((account) =>
      getMedia(
        account.qrUpload?.url,
        account.qrUpload?.mimeType ?? undefined,
      ),
    ),
  ]);

  const thumbnails = rest.slice(0, items.length);
  const qrSources = rest.slice(items.length);

  return {
    ...data,
    company: data.company
      ? {
          ...data.company,
          logo,
        }
      : data.company,
    branch: data.branch
      ? {
          ...data.branch,
          signature,
          signatureUpload: signature
            ? {
                ...(data.branch.signatureUpload ?? {}),
                url: signature,
              }
            : data.branch.signatureUpload,
          accounts: accounts.map((account, index) => {
            const qr = qrSources[index] || null;

            return {
              ...account,
              qrUpload: qr
                ? {
                    ...(account.qrUpload ?? {}),
                    url: qr,
                  }
                : account.qrUpload,
            };
          }),
        }
      : data.branch,
    items: items.map((item, index) => ({
      ...item,
      thumbnail: thumbnails[index],
    })),
  };
};

const renderInvoicePdf = async (data: InvoicePdfData) => {
  const pdfData = await prepareInvoicePdfData(data);

  return pdf(<InvoiceDocument data={pdfData} />).toBlob();
};

export { renderInvoicePdf };
