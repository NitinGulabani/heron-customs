const exportMessages = {
  create: "Export started. You can download the file here when it is ready.",
  list: "Exports fetched successfully",
  notFound: "Export not found",
  notReady: "This export is not ready yet",
  tooMany: (limit: number) =>
    `You already have ${limit} exports in progress. Wait until one is ready.`,
};

export default exportMessages;
