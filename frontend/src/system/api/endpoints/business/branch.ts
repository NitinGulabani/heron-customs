import { resource } from "../../helper/endpoint";

const branch = {
  ...resource(),
  switch: {
    method: "post",
    path: "switch/:id",
  },
};

export { branch };
