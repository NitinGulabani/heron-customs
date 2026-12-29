const userMessages = {
  create: {
    success: "User created successfully",
    exists: {
      email: "Email already exists",
    },
  },
  list: {
    success: "Users fetched successfully",
  },
  search: {
    success: "Users searched successfully",
  },
  detail: {
    success: "User fetched successfully",
    notFound: "User not found",
  },
  update: {
    success: "User updated successfully",
    notFound: "User not found",
    exists: {
      email: "Email already exists",
    },
  },
  status: {
    success: "User status updated successfully",
    notFound: "User not found",
  },
  remove: {
    success: "User removed successfully",
    notFound: "User not found",
  },
};

export default userMessages;
