import { resource } from "../../helper/endpoint";

const quotation = {
  ...resource(),

  copy: {
    method: "post" as const,
    path: "copy",
  },

  download: {
    method: "get" as const,
    path: "download/:id",
  },

  send: {
    method: "post" as const,
    path: "send/:id",
  },

  convert: {
    method: "post" as const,
    path: "convert/:id",
  },

  comments: {
    create: {
      method: "post" as const,
      path: "comments/create",
    },

    list: {
      method: "get" as const,
      path: "comments/list",
    },

    remove: {
      method: "delete" as const,
      path: "comments/remove/:id",
    },
  },
};

export { quotation };
