const exchangeRate = {
  list: { method: "get", path: "list" },
  create: { method: "post", path: "create" },
  update: { method: "put", path: "update/:id" },
  remove: { method: "delete", path: "remove/:id" },
};

export { exchangeRate };
