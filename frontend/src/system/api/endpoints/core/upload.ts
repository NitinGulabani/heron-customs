const upload = {
  signature: {
    path: "signature",
    method: "post",
  },
  status: {
    path: "status",
    method: "put",
  },
  remove: {
    path: "remove/:id",
    method: "put",
  },
};

export { upload };
