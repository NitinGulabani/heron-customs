const session = {
  list: {
    method: "get",
    path: "list",
  },
  remove: {
    method: "delete",
    path: "remove/:tokenHash",
  },
};

export { session };
