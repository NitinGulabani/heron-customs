import { authBase } from "./_base";
import { buildRoute } from "./helper";

const authRoute = (path = "", params?: Record<string, any>) =>
  buildRoute(`${authBase}/${path}`, params ?? {});

const staticRoutes = {
  publicPage: {
    home: "/",
    terms: "/terms-and-conditions",
    privacy: "/privacy-policy",
    contact: "/contact",
    paymentResponse: "/payment/response",
  },

  auth: {
    register: authRoute("register"),
    login: authRoute("login"),

    verification: authRoute("verification"),

    otpVerification: authRoute("otp-verification"),

    forgotPassword: authRoute("forgot-password"),

    resetPassword: authRoute("reset-password"),
  },
};

export { staticRoutes };
