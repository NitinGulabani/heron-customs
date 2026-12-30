import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { settings } = permissionConfig;

const setting = {
  detail: {
    method: "get",
    path: "detail",
    permission: settings.view.key,
  },

  update: {
    method: "put",
    path: "update",
    validator: {
      body: schema("setting.updateSchema"),
    },
    permission: settings.update.key,
  },
};

export { setting };
