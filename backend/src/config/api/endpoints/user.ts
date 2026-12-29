import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { users } = permissionConfig;

const user = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("user.createSchema"),
      query: schema("user.userQuerySchema"),
    },
    permission: users.create.key,
  },

  list: {
    method: "get",
    path: "list",
    validator: {
      query: schema("user.listSchema"),
    },
    permission: users.view.key,
  },

  search: {
    method: "get",
    path: "search",
    validator: {
      query: schema("user.searchFilterSchema"),
    },
    permission: users.view.key,
  },

  detail: {
    method: "get",
    path: "detail/:id",
    validator: {
      params: schema("shared.idSchema"),
      query: schema("user.userQuerySchema"),
    },
    permission: users.view.key,
  },

  update: {
    method: "put",
    path: "update/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("user.updateSchema"),
      query: schema("user.userQuerySchema"),
    },
    permission: users.update.key,
  },

  status: {
    method: "put",
    path: "status/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("user.updateStatusSchema"),
      query: schema("user.userQuerySchema"),
    },
    permission: users.update.key,
  },

  remove: {
    method: "delete",
    path: "remove/:id",
    validator: {
      params: schema("shared.idSchema"),
      query: schema("user.userQuerySchema"),
    },
    permission: users.remove.key,
  },
};

export { user };
