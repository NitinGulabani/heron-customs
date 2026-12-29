import { resource } from "../../helper/endpoint";

const permission = {
  ...resource(),
  assigned: {
    method: "get",
    path: "assigned",
  },

  assignRole: {
    method: "put",
    path: "assign/role",
  },

  assignJobRole: {
    method: "put",
    path: "assign/job-role",
  },

  assignUser: {
    method: "put",
    path: "assign/user",
  },
};

export { permission };
