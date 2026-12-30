const declaration = {
  list: { method: "get", path: "list" },
  detail: { method: "get", path: "detail/:id" },
  file: { method: "get", path: "file/:id" },
  create: { method: "post", path: "create" },
};

export { declaration };
