const permissionConfig = {
  users: {
    view: {
      key: "users.view",
      name: "View",
      description: "Allows viewing users.",
    },
    create: {
      key: "users.create",
      name: "Create",
      description: "Allows creating users.",
    },
    update: {
      key: "users.update",
      name: "Update",
      description: "Allows updating users.",
    },
    remove: {
      key: "users.remove",
      name: "Remove",
      description: "Allows removing users.",
    },
  },
  sessions: {
    view: {
      key: "sessions.view",
      name: "View",
      description: "Allows viewing sessions.",
    },
    remove: {
      key: "sessions.remove",
      name: "Remove",
      description: "Allows removing sessions.",
    },
  },
};

export { permissionConfig };
