type DeclarationInfo = {
  id: number;
  importer: string;
  invoiceNumber: string | null;
  link: string;
};

const about = ({ id, importer, invoiceNumber }: DeclarationInfo) => {
  return `Declaration ${id} for ${importer}, invoice ${invoiceNumber ?? "without a number"}`;
};

const emailMessages = {
  approvalNeeded: (info: DeclarationInfo & { priority: string }) => ({
    subject: `${info.priority} priority: declaration ${info.id} needs your approval`,
    body: `${about(info)}, is waiting for your approval.\n\nOpen it here: ${info.link}`,
  }),

  returned: (info: DeclarationInfo & { by: string; comment: string }) => ({
    subject: `Declaration ${info.id} was returned to you`,
    body: `${about(info)}, was returned by ${info.by}.\n\nComment: ${info.comment}\n\nCorrect it and submit it again: ${info.link}`,
  }),

  rejected: (info: DeclarationInfo & { by: string; reason: string }) => ({
    subject: `Declaration ${info.id} was rejected`,
    body: `${about(info)}, was rejected by ${info.by}.\n\nReason: ${info.reason}\n\nThis is final. See it here: ${info.link}`,
  }),

  held: (info: DeclarationInfo & { by: string; reason: string }) => ({
    subject: `Customs put declaration ${info.id} on hold`,
    body: `${about(info)}, was put on hold by customs. The hold was recorded by ${info.by}.\n\nReason: ${info.reason}\n\nOpen it here: ${info.link}`,
  }),
};

export default emailMessages;
export type { DeclarationInfo };
