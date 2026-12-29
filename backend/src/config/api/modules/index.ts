import { controller, endpoint } from "@/system/import";

const modules = {
  users: {
    endpoints: endpoint("user"),
    middleware: ["auth", "permission"],
    controller: controller("user"),
    tenant: true,
  },

  auth: {
    endpoints: endpoint("auth"),
    controller: controller("auth"),
  },

  admin: {
    auth: {
      endpoints: endpoint("adminAuth"),
      controller: controller("adminAuth"),
    },
  },

  sessions: {
    endpoints: endpoint("session"),
    controller: controller("session"),
    middleware: ["auth", "permission"],
    tenant: true,
  },
};

export { modules };
