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

  importers: {
    endpoints: endpoint("importer"),
    controller: controller("importer"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  ports: {
    endpoints: endpoint("port"),
    controller: controller("port"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  "exchange-rates": {
    endpoints: endpoint("exchangeRate"),
    controller: controller("exchangeRate"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  settings: {
    endpoints: endpoint("setting"),
    controller: controller("setting"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  "approval-rules": {
    endpoints: endpoint("approvalRule"),
    controller: controller("approvalRule"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  declarations: {
    endpoints: endpoint("declaration"),
    controller: controller("declaration"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  "api-keys": {
    endpoints: endpoint("apiKey"),
    controller: controller("apiKey"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  webhooks: {
    endpoints: endpoint("webhook"),
    controller: controller("webhook"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  reports: {
    endpoints: endpoint("report"),
    controller: controller("report"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  exports: {
    endpoints: endpoint("export"),
    controller: controller("export"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  audit: {
    endpoints: endpoint("audit"),
    controller: controller("audit"),
    middleware: ["auth", "permission"],
    tenant: true,
  },

  // For partners, with an API key instead of a session
  v1: {
    endpoints: endpoint("publicApi"),
    controller: controller("publicApi"),
    middleware: ["apiKey"],
    "openapi.json": {
      endpoints: endpoint("openApiDocument"),
      controller: controller("publicApi"),
    },
  },
};

export { modules };
