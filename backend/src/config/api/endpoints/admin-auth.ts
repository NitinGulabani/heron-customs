import { schema } from "@/system/import";

const adminAuth = {
  login: {
    method: "post",
    path: "login",
    validator: {
      body: schema("adminAuth.loginSchema"),
    },
  },
};

export { adminAuth };
