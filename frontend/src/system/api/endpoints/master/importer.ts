const importer = {
  list: { method: "get", path: "list" },
  options: { method: "get", path: "options" },
  create: { method: "post", path: "create" },
  update: { method: "put", path: "update/:id" },
};

export { importer };
