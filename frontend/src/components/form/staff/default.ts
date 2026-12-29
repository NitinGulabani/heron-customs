import { UserStatus } from "@/enums/user";

const defaultStaff = {
  name: "",
  email: "",
  phone: {
    code: "",
    number: "",
  },
  status: UserStatus.ACTIVE,
  jobRoleId: 0,
};

export { defaultStaff };
