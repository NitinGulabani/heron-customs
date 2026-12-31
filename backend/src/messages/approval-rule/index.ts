const approvalRuleMessages = {
  create: "Approval rule added successfully",
  list: "Approval rules fetched successfully",
  update: "Approval rule updated successfully",
  turnedOn: "Approval rule turned on",
  turnedOff: "Approval rule turned off",
  reorder: "Approval rules reordered successfully",
  remove: "Approval rule deleted successfully",
  history: "Approval rule history fetched successfully",
  preview: "Matching declarations found",
  approvers: "Approvers fetched successfully",
  notFound: "Approval rule not found",
  orderChanged: "The rules changed after you opened this page. Reload and try again.",
  reasonNeeded: "Write the reason that people will see",
  fewUsers: "Choose at least as many people as the approvals needed",
  badUsers: "Choose only active Brokers and Admins",
  condition: {
    needed: "Add at least one condition",
    tooMany: "A rule can have up to 20 conditions",
    list: "Choose at least one value",
    value: "Use an amount with up to 2 decimal places",
    weight: "Use a weight in kg with up to 3 decimal places",
    chapter: "A tariff chapter has 2 digits, such as 84",
    importer: "Choose an importer",
    importerNotFound: "This importer does not exist",
  },
};

export default approvalRuleMessages;
