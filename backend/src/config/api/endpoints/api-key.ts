import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { apiKeys } = permissionConfig;

const apiKey = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("apiKey.createSchema"),
    },
    permission: apiKeys.create.key,
  },

  list: {
    method: "get",
    path: "list",
    permission: apiKeys.view.key,
  },

  revoke: {
    method: "post",
    path: "revoke/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: apiKeys.revoke.key,
  },
};

export { apiKey };
