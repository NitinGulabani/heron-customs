const auth = {
  login: {
    method: "post",
    path: "login",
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
