import { pdf } from "@react-pdf/renderer";

import QuotationDocument from "./document";
import { getMedia } from "./helper";
import { QuotationPdfData } from "./type";

const prepareQuotationPdfData = async (
  data: QuotationPdfData,
): Promise<QuotationPdfData> => {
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

const renderQuotationPdf = async (data: QuotationPdfData) => {
  const pdfData = await prepareQuotationPdfData(data);

  return pdf(<QuotationDocument data={pdfData} />).toBlob();
};

export { renderQuotationPdf };
