const declarationMessages = {
  create: "Invoice uploaded successfully",
  list: "Declarations fetched successfully",
  detail: "Declaration fetched successfully",
  update: "Declaration saved successfully",
  notFound: "Declaration not found",
  changed: "Someone else changed this declaration after you opened it. Reload to see the latest values.",
  locked: "A declaration can only be corrected while it is Received or Returned",
  line: {
    notFound: "This goods line no longer exists",
    codeNeeded: "Enter the HS code before you confirm this line",
  },
  file: {
    required: "Choose the commercial invoice",
    notPdf: "The invoice must be a PDF file",
    notFound: "Invoice file not found",
  },
};

export default declarationMessages;
