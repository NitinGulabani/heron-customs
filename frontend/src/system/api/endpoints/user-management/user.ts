import { resource } from "../../helper/endpoint";

const user = {
  ...resource(),
  account: {
    method: "put",
    path: "account",
    authenticate: true,
  },
  removeAccount: {
    method: "delete",
    path: "remove-account",
    authenticate: true,
  },
};

export { user };
