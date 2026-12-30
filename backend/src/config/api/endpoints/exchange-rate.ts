import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { exchangeRates } = permissionConfig;

const exchangeRate = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("exchangeRate.createSchema"),
    },
    permission: exchangeRates.create.key,
  },

  list: {
    method: "get",
    path: "list",
    validator: {
      query: schema("exchangeRate.listSchema"),
    },
    permission: exchangeRates.view.key,
  },

  update: {
    method: "put",
    path: "update/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("exchangeRate.updateSchema"),
    },
    permission: exchangeRates.update.key,
  },

  remove: {
    method: "delete",
    path: "remove/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: exchangeRates.remove.key,
  },
};

export { exchangeRate };
