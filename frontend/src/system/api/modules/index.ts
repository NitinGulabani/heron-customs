import { endpoint } from "@/system/imports";
import { ModuleConfigType } from "./type";

const modules: ModuleConfigType = {
  auth: {
    prefix: "auth",
    endpoints: endpoint("auth"),
  },
  adminAuth: {
    prefix: "admin/auth",
    endpoints: endpoint("adminAuth"),
  },
  user: {
    prefix: "users",
    endpoints: endpoint("user"),
    authenticate: true,
  },
  session: {
    prefix: "sessions",
    endpoints: endpoint("session"),
    authenticate: true,
  },
  importer: {
    prefix: "importers",
    endpoints: endpoint("importer"),
    authenticate: true,
  },
  port: {
    prefix: "ports",
    endpoints: endpoint("port"),
    authenticate: true,
  },
  exchangeRate: {
    prefix: "exchange-rates",
    endpoints: endpoint("exchangeRate"),
    authenticate: true,
  },
  setting: {
    prefix: "settings",
    endpoints: endpoint("setting"),
    authenticate: true,
  },
  approvalRule: {
    prefix: "approval-rules",
    endpoints: endpoint("approvalRule"),
    authenticate: true,
  },
  apiKey: {
    prefix: "api-keys",
    endpoints: endpoint("apiKey"),
    authenticate: true,
  },
  webhook: {
    prefix: "webhooks",
    endpoints: endpoint("webhook"),
    authenticate: true,
  },
  report: {
    prefix: "reports",
    endpoints: endpoint("report"),
    authenticate: true,
  },
  export: {
    prefix: "exports",
    endpoints: endpoint("export"),
    authenticate: true,
  },
  audit: {
    prefix: "audit",
    endpoints: endpoint("audit"),
    authenticate: true,
  },
  declaration: {
    prefix: "declarations",
    endpoints: endpoint("declaration"),
    authenticate: true,
  },
};

export { modules };
