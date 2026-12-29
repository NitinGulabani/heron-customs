const report = {
  quotation: {
    method: "post" as const,
    path: "quotation",
  },

  invoice: {
    method: "post" as const,
    path: "invoice",
  },

  profitLoss: {
    method: "post" as const,
    path: "profit-loss",
  },
};

export { report };
