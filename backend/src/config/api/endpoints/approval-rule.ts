import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { approvalRules } = permissionConfig;

const approvalRule = {
  create: {
    method: "post",
    path: "create",
    validator: {
      body: schema("approvalRule.ruleSchema"),
    },
    permission: approvalRules.create.key,
  },

  list: {
    method: "get",
    path: "list",
    permission: approvalRules.view.key,
  },

  approvers: {
    method: "get",
    path: "approvers",
    permission: approvalRules.view.key,
  },

  history: {
    method: "get",
    path: "history",
    validator: {
      query: schema("approvalRule.historySchema"),
    },
    permission: approvalRules.view.key,
  },

  // Only reads, but the draft is too long for a URL
  preview: {
    method: "post",
    path: "preview",
    validator: {
      body: schema("approvalRule.previewSchema"),
    },
    permission: approvalRules.view.key,
  },

  reorder: {
    method: "put",
    path: "reorder",
    validator: {
      body: schema("approvalRule.reorderSchema"),
    },
    permission: approvalRules.update.key,
  },

  update: {
    method: "put",
    path: "update/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("approvalRule.ruleSchema"),
    },
    permission: approvalRules.update.key,
  },

  status: {
    method: "put",
    path: "status/:id",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("approvalRule.statusSchema"),
    },
    permission: approvalRules.update.key,
  },

  remove: {
    method: "delete",
    path: "remove/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: approvalRules.remove.key,
  },
};

export { approvalRule };
