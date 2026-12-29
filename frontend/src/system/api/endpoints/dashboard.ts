const dashboard = {
  summary: {
    method: "get" as const,
    path: "summary",
  },

  monthlyOverview: {
    method: "get" as const,
    path: "monthly-overview",
  },

  revenueChart: {
    method: "get" as const,
    path: "revenue-chart",
  },

  remainingPayments: {
    method: "get" as const,
    path: "remaining-payments",
  },

  paymentReminders: {
    method: "get" as const,
    path: "payment-reminders",
  },

  recentPayments: {
    method: "get" as const,
    path: "recent-payments",
  },

  quotationFollowUps: {
    method: "get" as const,
    path: "quotation-follow-ups",
  },

  stockAlerts: {
    method: "get" as const,
    path: "stock-alerts",
  },
};

export { dashboard };
