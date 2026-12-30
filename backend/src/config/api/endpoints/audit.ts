import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { audit: permissions } = permissionConfig;

const audit = {
  list: {
    method: "get",
    path: "list",
    validator: {
      query: schema("audit.listSchema"),
    },
    permission: permissions.view.key,
  },

  filters: {
    method: "get",
    path: "filters",
    permission: permissions.view.key,
  },
};

export { audit };
