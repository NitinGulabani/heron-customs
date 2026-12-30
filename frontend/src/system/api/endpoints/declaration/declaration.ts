const declaration = {
  list: { method: "get", path: "list" },
  detail: { method: "get", path: "detail/:id" },
  file: { method: "get", path: "file/:id" },
  update: { method: "put", path: "update/:id" },
  submit: { method: "post", path: "submit/:id" },
  approve: { method: "post", path: "approve/:id" },
  return: { method: "post", path: "return/:id" },
  reject: { method: "post", path: "reject/:id" },
  approvers: { method: "get", path: "approvers/:id" },
  reassign: { method: "post", path: "reassign/:id" },
  create: { method: "post", path: "create" },
};

export { declaration };
