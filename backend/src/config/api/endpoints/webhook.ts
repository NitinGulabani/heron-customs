import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { webhooks } = permissionConfig;

const webhook = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("webhook.createSchema"),
    },
    permission: webhooks.create.key,
  },

  list: {
    method: "get",
    path: "list",
    permission: webhooks.view.key,
  },

  deliveries: {
    method: "get",
    path: "deliveries/:id",
    validator: {
      params: schema("shared.idSchema"),
      query: schema("webhook.deliveriesSchema"),
    },
    permission: webhooks.view.key,
  },

  // The id is that of the delivery
  resend: {
    method: "post",
    path: "resend/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: webhooks.update.key,
  },

  status: {
    method: "put",
    path: "status/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("webhook.statusSchema"),
    },
    permission: webhooks.update.key,
  },

  remove: {
    method: "delete",
    path: "remove/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: webhooks.remove.key,
  },
};

export { webhook };
