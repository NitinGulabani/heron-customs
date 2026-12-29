const auth = {
  register: {
    method: "post",
    path: "register",
  },

  login: {
    method: "post",
    path: "login",
  },
  resendOtp: {
    method: "post",
    path: "resend-otp",
  },
  verification: {
    method: "post",
    path: "verification",
  },

  refreshToken: {
    method: "post",
    path: "refresh-token",
  },

  logout: {
    method: "post",
    path: "logout",
    authenticate: true,
  },

  me: {
    method: "get",
    path: "me",
    authenticate: true,
  },
};

export { auth };
