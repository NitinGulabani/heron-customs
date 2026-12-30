const exportEndpoints = {
  create: { method: "post", path: "create" },
  list: { method: "get", path: "list" },
  file: { method: "get", path: "file/:id" },
};

export { exportEndpoints };
