import { resource } from "../../helper/endpoint";

const user = {
  ...resource({
    actions: {
      restore: false,
      import: false,
      export: false,
      action: false,
    },
  }),
};

export { user };
