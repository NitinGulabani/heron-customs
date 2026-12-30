const approvalRule = {
  list: { method: "get", path: "list" },
  approvers: { method: "get", path: "approvers" },
  history: { method: "get", path: "history" },
  create: { method: "post", path: "create" },
  reorder: { method: "put", path: "reorder" },
  update: { method: "put", path: "update/:id" },
  status: { method: "put", path: "status/:id" },
  remove: { method: "delete", path: "remove/:id" },
};

export { approvalRule };
