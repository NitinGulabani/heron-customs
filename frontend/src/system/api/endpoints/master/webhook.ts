const webhook = {
  list: { method: "get", path: "list" },
  create: { method: "post", path: "create" },
  status: { method: "put", path: "status/:id" },
  remove: { method: "delete", path: "remove/:id" },
};

export { webhook };
