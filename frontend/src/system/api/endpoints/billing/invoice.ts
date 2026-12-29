import { resource } from "../../helper/endpoint";

const invoice = {
  ...resource(),

  download: {
    method: "get" as const,
    path: "download/:id",
  },

  send: {
    method: "post" as const,
    path: "send/:id",
  },

  payments: {
    create: {
      method: "post" as const,
      path: "payments/create",
    },

    list: {
      method: "get" as const,
      path: "payments/list",
    },

    remove: {
      method: "delete" as const,
      path: "payments/remove/:id",
    },
  },

  reminders: {
    create: {
      method: "post" as const,
      path: "reminders/create",
    },

    list: {
      method: "get" as const,
      path: "reminders/list",
    },

    remove: {
      method: "delete" as const,
      path: "reminders/remove/:id",
    },
  },
};

export { invoice };
