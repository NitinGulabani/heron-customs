import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { ports } = permissionConfig;

const port = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("port.createSchema"),
    },
    permission: ports.create.key,
  },

  list: {
    method: "get",
    path: "list",
    validator: {
      query: schema("port.listSchema"),
    },
    permission: ports.view.key,
  },

  options: {
    method: "get",
    path: "options",
    permission: ports.view.key,
  },

  detail: {
    method: "get",
    path: "detail/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: ports.view.key,
  },

  update: {
    method: "put",
    path: "update/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("port.updateSchema"),
    },
    permission: ports.update.key,
  },
};

export { port };
