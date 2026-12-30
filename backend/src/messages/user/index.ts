const userMessages = {
  ownAccount: "You cannot remove, deactivate or change the role of your own account",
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
    hasHistory: "This user has history, so deactivate them instead",
    notFound: "User not found",
  },
};

export default userMessages;
