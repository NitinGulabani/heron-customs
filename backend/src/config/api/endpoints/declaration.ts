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

  filters: {
    method: "get",
    path: "filters",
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

  submit: {
    method: "post",
    path: "submit/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.submitSchema"),
    },
    permission: declarations.submit.key,
  },

  approve: {
    method: "post",
    path: "approve/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.approveSchema"),
    },
    permission: declarations.decide.key,
  },

  returnToSender: {
    method: "post",
    path: "return/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.returnSchema"),
    },
    permission: declarations.decide.key,
  },

  reject: {
    method: "post",
    path: "reject/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.rejectSchema"),
    },
    permission: declarations.decide.key,
  },

  approvers: {
    method: "get",
    path: "approvers/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: declarations.reassign.key,
  },

  reassign: {
    method: "post",
    path: "reassign/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.reassignSchema"),
    },
    permission: declarations.reassign.key,
  },

  lodge: {
    method: "post",
    path: "lodge/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.lodgeSchema"),
    },
    permission: declarations.customs.key,
  },

  hold: {
    method: "post",
    path: "hold/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.holdSchema"),
    },
    permission: declarations.customs.key,
  },

  clear: {
    method: "post",
    path: "clear/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("declaration.clearSchema"),
    },
    permission: declarations.customs.key,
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
