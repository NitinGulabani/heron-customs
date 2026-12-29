import { resource } from "../../helper/endpoint";

const company = {
  ...resource(),
  taxes: {
    method: "get",
    path: ":id/taxes",
  },
  switch: {
    method: "post",
    path: "switch/:id",
  },
};

export { company };
