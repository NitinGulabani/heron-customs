import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { sessions } = permissionConfig;

const session = {
  list: {
    method: "get",
    path: "list",
    permission: sessions.view.key,
  },

  remove: {
    method: "delete",
    path: "remove/:tokenHash",
    validator: {
      params: schema("shared.tokenHashSchema"),
    },
    permission: sessions.remove.key,
  },
};

export { session };
