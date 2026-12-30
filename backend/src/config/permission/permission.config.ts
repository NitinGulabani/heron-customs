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
  importers: {
    view: {
      key: "importers.view",
      name: "View",
      description: "Allows viewing importers.",
    },
    create: {
      key: "importers.create",
      name: "Create",
      description: "Allows creating importers.",
    },
    update: {
      key: "importers.update",
      name: "Update",
      description: "Allows updating importers.",
    },
  },
  ports: {
    view: {
      key: "ports.view",
      name: "View",
      description: "Allows viewing ports.",
    },
    create: {
      key: "ports.create",
      name: "Create",
      description: "Allows creating ports.",
    },
    update: {
      key: "ports.update",
      name: "Update",
      description: "Allows updating ports.",
    },
  },
  exchangeRates: {
    view: {
      key: "exchange_rates.view",
      name: "View",
      description: "Allows viewing exchange rates.",
    },
    create: {
      key: "exchange_rates.create",
      name: "Create",
      description: "Allows creating exchange rates.",
    },
    update: {
      key: "exchange_rates.update",
      name: "Update",
      description: "Allows updating exchange rates.",
    },
    remove: {
      key: "exchange_rates.remove",
      name: "Remove",
      description: "Allows removing exchange rates.",
    },
  },
  settings: {
    view: {
      key: "settings.view",
      name: "View",
      description: "Allows viewing settings.",
    },
    update: {
      key: "settings.update",
      name: "Update",
      description: "Allows updating settings.",
    },
  },
  declarations: {
    view: {
      key: "declarations.view",
      name: "View",
      description: "Allows viewing declarations.",
    },
    create: {
      key: "declarations.create",
      name: "Create",
      description: "Allows creating declarations.",
    },
    update: {
      key: "declarations.update",
      name: "Update",
      description: "Allows correcting declarations and their goods lines.",
    },
    submit: {
      key: "declarations.submit",
      name: "Submit",
      description: "Allows sending declarations for review.",
    },
    decide: {
      key: "declarations.decide",
      name: "Decide",
      description: "Allows approving, returning and rejecting declarations.",
    },
    reassign: {
      key: "declarations.reassign",
      name: "Reassign",
      description: "Allows giving a pending approval to someone else.",
    },
    customs: {
      key: "declarations.customs",
      name: "Customs",
      description: "Allows lodging declarations and recording holds and clearances.",
    },
  },
  apiKeys: {
    view: {
      key: "api_keys.view",
      name: "View",
      description: "Allows viewing API keys, but never the keys themselves.",
    },
    create: {
      key: "api_keys.create",
      name: "Create",
      description: "Allows creating API keys.",
    },
    revoke: {
      key: "api_keys.revoke",
      name: "Revoke",
      description: "Allows revoking API keys.",
    },
  },
  webhooks: {
    view: {
      key: "webhooks.view",
      name: "View",
      description: "Allows viewing webhooks, but never their secrets.",
    },
    create: {
      key: "webhooks.create",
      name: "Create",
      description: "Allows adding webhooks.",
    },
    update: {
      key: "webhooks.update",
      name: "Update",
      description: "Allows turning webhooks on and off.",
    },
    remove: {
      key: "webhooks.remove",
      name: "Remove",
      description: "Allows deleting webhooks.",
    },
  },
  reports: {
    view: {
      key: "reports.view",
      name: "View",
      description: "Allows viewing reports.",
    },
  },
  audit: {
    view: {
      key: "audit.view",
      name: "View",
      description: "Allows viewing who changed what, and when.",
    },
  },
  exports: {
    view: {
      key: "exports.view",
      name: "View",
      description: "Allows viewing and downloading your own exports.",
    },
    create: {
      key: "exports.create",
      name: "Create",
      description: "Allows exporting the declarations that you can see.",
    },
  },
  approvalRules: {
    view: {
      key: "approval_rules.view",
      name: "View",
      description: "Allows viewing approval rules and their history.",
    },
    create: {
      key: "approval_rules.create",
      name: "Create",
      description: "Allows creating approval rules.",
    },
    update: {
      key: "approval_rules.update",
      name: "Update",
      description: "Allows editing, reordering and turning off approval rules.",
    },
    remove: {
      key: "approval_rules.remove",
      name: "Remove",
      description: "Allows deleting approval rules.",
    },
  },
};

export { permissionConfig };
