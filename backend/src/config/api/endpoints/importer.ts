import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { importers } = permissionConfig;

const importer = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("importer.createSchema"),
    },
    permission: importers.create.key,
  },

  list: {
    method: "get",
    path: "list",
    validator: {
      query: schema("importer.listSchema"),
    },
    permission: importers.view.key,
  },

  options: {
    method: "get",
    path: "options",
    permission: importers.view.key,
  },

  detail: {
    method: "get",
    path: "detail/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: importers.view.key,
  },

  update: {
    method: "put",
    path: "update/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("importer.updateSchema"),
    },
    permission: importers.update.key,
  },
};

export { importer };
