import { resource } from "../../helper/endpoint";

const inquiry = resource({
  actions: {
    list: true,
    search: true,
    detail: true,
    create: true,
    update: false,
    status: false,
    remove: false,
    restore: false,
    import: false,
    export: false,
    action: false,
  },
});

export { inquiry };
