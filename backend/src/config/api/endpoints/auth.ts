import { schema } from "@/system/import";

const auth = {
  login: {
    method: "post",
    path: "login",
    validator: {
      body: schema("auth.loginSchema"),
    },
  },

  refreshToken: {
    method: "post",
    path: "refresh-token",
    validator: {
      body: schema("auth.refreshTokenSchema"),
    },
  },

  logout: {
    method: "post",
    path: "logout",
    middleware: "auth",
  },

  me: {
    method: "get",
    path: "me",
    middleware: "auth",
  },
};

export { auth };
