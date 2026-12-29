const permissionDependencies: Record<string, Record<string, string[]>> = {
  users: {
    create: ["users.view"],
    update: ["users.view"],
    remove: ["users.view"],
  },
  sessions: {
    remove: ["sessions.view"],
  },
};

export { permissionDependencies };
