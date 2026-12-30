import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { declarations } = permissionConfig;

const declaration = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("declaration.createSchema"),
    },
    middleware: "invoiceUpload",
    permission: declarations.create.key,
  },

  list: {
    method: "get",
    path: "list",
    validator: {
      query: schema("declaration.listSchema"),
    },
    permission: declarations.view.key,
  },

  detail: {
    method: "get",
    path: "detail/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: declarations.view.key,
  },

  update: {
    method: "put",
    path: "update/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.updateSchema"),
    },
    permission: declarations.update.key,
  },

  file: {
    method: "get",
    path: "file/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: declarations.view.key,
  },
};

export { declaration };
