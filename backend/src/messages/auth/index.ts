const login = {
  success: "Login successful",
  invalid: "Invalid email or password",
  disabled: "Your account has been disabled. Please contact support",
  tooMany: (minutes: number) =>
    `Too many wrong passwords. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`,
};

const refreshToken = {
  success: "Access token refreshed successfully",
  invalid: "The refresh token is invalid",
  expired: "Your session has expired. Please log in again",
};

const logout = {
  success: "You have been logged out successfully",
  unauthorized: "You are not authorized to perform this action",
};

const me = {
  success: "User details retrieved successfully",
  userNotFound: "Your account could not be found",
};

const authMessages = {
  login,
  refreshToken,
  logout,
  me,
};

export { authMessages };
