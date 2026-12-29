import { ResourceConfig } from "./type";

const resource = (config = {} as ResourceConfig) => {
  const {
    list = true,
    search = true,
    detail = true,
    create = true,
    update = true,
    status = true,
    remove = true,
    restore = true,
    import: importAction = true,
    export: exportAction = true,
    action = true,
  } = config.actions ?? {};

  const endpoint = (method: "get" | "post" | "put" | "delete", path: string) => ({
    method,
    path,
  });

  return {
    ...(list && {
      list: endpoint("get", "list"),
    }),
    ...(search && {
      search: endpoint("get", "search"),
    }),

    ...(detail && {
      detail: endpoint("get", "detail/:id"),
    }),

    ...(create && {
      create: endpoint("post", "create"),
    }),

    ...(update && {
      update: endpoint("put", "update/:id"),
    }),
    ...(status && {
      status: endpoint("put", "status/:id"),
    }),
    ...(remove && {
      remove: endpoint("delete", "remove/:id"),
    }),

    ...(restore && {
      restore: endpoint("put", "restore/:id"),
    }),

    ...(importAction && {
      import: endpoint("post", "import"),
    }),

    ...(exportAction && {
      export: endpoint("get", "export"),
    }),

    ...(action && {
      action: endpoint("post", "action"),
    }),
  };
};

export { resource };
