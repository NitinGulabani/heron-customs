import { schema } from "@/system/import";

// The API for partners, under /api/v1. Each name is the operationId in the
// OpenAPI description, and "permission" says if a read-only key may use it.
const publicApi = {
  listDeclarations: {
    method: "get",
    path: "declarations",
    validator: {
      query: schema("publicApi.declarationsSchema"),
    },
    permission: "api.read",
  },

  getDeclaration: {
    method: "get",
    path: "declarations/:id",
    validator: {
      params: schema("shared.idSchema"),
    },
    permission: "api.read",
  },

  createDeclaration: {
    method: "post",
    path: "declarations",
    validator: {
      body: schema("publicApi.createSchema"),
    },
    middleware: "invoiceUpload",
    permission: "api.write",
  },

  holdDeclaration: {
    method: "post",
    path: "declarations/:id/hold",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("publicApi.holdSchema"),
    },
    permission: "api.write",
  },

  clearDeclaration: {
    method: "post",
    path: "declarations/:id/clearance",
    validator: {
      params: schema("shared.idSchema"),
      body: schema("publicApi.clearSchema"),
    },
    permission: "api.write",
  },

  listImporters: {
    method: "get",
    path: "importers",
    validator: {
      query: schema("publicApi.pageSchema"),
    },
    permission: "api.read",
  },

  listPorts: {
    method: "get",
    path: "ports",
    validator: {
      query: schema("publicApi.pageSchema"),
    },
    permission: "api.read",
  },
};

export { publicApi };
