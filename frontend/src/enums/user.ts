enum UserRole {
  ADMIN = "admin",
  STAFF = "staff",
  SUPER_ADMIN = "super-admin",
}

enum UserStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  BLOCKED = "blocked",
  SUSPENDED = "suspended",
}

enum Gender {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}

export { UserRole, UserStatus, Gender };
