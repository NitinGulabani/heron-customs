const declarationMessages = {
  create: "Invoice uploaded successfully",
  list: "Declarations fetched successfully",
  detail: "Declaration fetched successfully",
  update: "Declaration saved successfully",
  notFound: "Declaration not found",
  changed: "Someone else changed this declaration after you opened it. Reload to see the latest values.",
  locked: "A declaration can only be corrected while it is Received or Returned",
  submit: {
    done: "Declaration sent for review",
    autoRejected: "An approval rule rejected this declaration",
    state: "Only a Received or Returned declaration can be submitted",
    exporterName: "Enter the exporter name",
    invoiceNumber: "Enter the invoice number",
    invoiceDate: "Enter the invoice date",
    currency: "Enter the currency",
    totalValue: "Enter the total value",
    grossWeightKg: "Enter the gross weight",
    originCountry: "Enter the country of origin",
    noLines: "Add at least one goods line",
    lineCode: (line: number) => `Goods line ${line} has no HS code`,
    lineWeight: (line: number) => `Goods line ${line} has no net weight`,
    lineConfirmed: (line: number) => `Goods line ${line} is not confirmed`,
    tooHeavy: (net: string, gross: string) =>
      `The goods lines weigh ${net} kg in total, which is more than the gross weight of ${gross} kg`,
    noRate: (currency: string, month: string) =>
      `There is no ${currency} exchange rate for ${month}. Ask an Admin to add it.`,
    tooLarge: "The total value is too large to convert to the base currency",
    fewApprovers: (rule: string, needed: number, found: number) => {
      const people = needed === 1 ? "1 approver" : `${needed} different approvers`;
      const available = found === 0 ? "nobody" : `only ${found}`;
      return `${rule} needs ${people}, but ${available} can approve this declaration. Ask an Admin to add users or change the rule.`;
    },
  },
  review: {
    approve: "Approval saved",
    returned: "Declaration returned",
    reject: "Declaration rejected",
    reassign: "Approval reassigned",
    approvers: "Approvers fetched successfully",
    state: "This declaration is no longer waiting for review",
    ownDeclaration: "You cannot decide on a declaration that you submitted",
    notAssigned: "This declaration is not waiting for your approval",
    decided: "You have already approved this declaration",
    commentNeeded: "Write a comment for the person who submitted it",
    reasonNeeded: "Write the reason for the rejection",
    notPending: "This person has no pending approval on this declaration",
    notEligible: "This person cannot approve this declaration",
    tooFew: "They are already an approver, and too few different approvers would be left",
  },
  customs: {
    lodge: "Declaration lodged",
    hold: "Hold recorded",
    clear: "Clearance recorded",
    notApproved: "Only an Approved declaration can be lodged",
    notLodged: "Only a Lodged or Held declaration can be held or cleared",
    numberTaken: "This lodgement number is already used on another declaration",
    numberNeeded: "Enter the lodgement number",
    reasonNeeded: "Enter the reason that customs gave",
    referenceNeeded: "Enter the clearance reference",
  },
  filters: {
    options: "Filters fetched successfully",
    dates: "This date is before the first one",
  },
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
