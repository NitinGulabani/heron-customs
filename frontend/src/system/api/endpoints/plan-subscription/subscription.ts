import { resource } from "../../helper/endpoint";

const subscription = {
  ...resource({
    actions: {
      remove: false,
      restore: false,
    },
  }),
  my: {
    method: "get",
    path: "my",
  },
  myDetail: {
    method: "get",
    path: "my/:id",
  },
  status: {
    method: "put",
    path: "status/:id",
  },
};

export { subscription };
