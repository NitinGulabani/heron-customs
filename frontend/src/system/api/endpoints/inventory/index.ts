import { resource } from "../../helper/endpoint";

const inventory = resource({
  actions: {
    list: true,
    detail: true,
    create: true,
    search: true,
    update: false,
    status: false,
    remove: false,
    restore: false,
    import: false,
    export: false,
    action: false,
  },
});

export { inventory };
