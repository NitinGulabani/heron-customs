const apiKey = {
  list: { method: "get", path: "list" },
  create: { method: "post", path: "create" },
  revoke: { method: "post", path: "revoke/:id" },
};

export { apiKey };
