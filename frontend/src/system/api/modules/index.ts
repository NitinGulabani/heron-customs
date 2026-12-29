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
};

export { modules };
