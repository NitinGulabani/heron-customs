const webhook = {
  list: { method: "get", path: "list" },
  create: { method: "post", path: "create" },
  deliveries: { method: "get", path: "deliveries/:id" },
  resend: { method: "post", path: "resend/:id" },
  status: { method: "put", path: "status/:id" },
  remove: { method: "delete", path: "remove/:id" },
};

export { webhook };
