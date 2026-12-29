const adminAuth = {
  login: {
    method: "post",
    path: "login",
  },
  forgotPassword: {
    method: "post",
    path: "forgot-password",
  },
  resendOtp: {
    method: "post",
    path: "resend-otp",
  },
  verifyOtp: {
    method: "post",
    path: "verify-otp",
  },
  resetPassword: {
    method: "post",
    path: "reset-password",
  },
};

export { adminAuth };
