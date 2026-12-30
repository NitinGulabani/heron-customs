import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { exports: permissions } = permissionConfig;

const exportEndpoints = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("export.createSchema"),
    },
    permission: permissions.create.key,
  },

  list: {
    method: "get",
    path: "list",
    permission: permissions.view.key,
  },

  file: {
    method: "get",
    path: "file/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: permissions.view.key,
  },
};

export { exportEndpoints };
