import { resource } from "../../helper/endpoint";

const purchaseOrderRequest = {
  ...resource(),

  download: {
    method: "get" as const,
    path: "download/:id",
  },

  send: {
    method: "post" as const,
    path: "send/:id",
  },
};

export { purchaseOrderRequest };
