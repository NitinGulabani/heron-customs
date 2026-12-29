enum UserRole {
  DECLARANT = "DECLARANT",
  BROKER = "BROKER",
  ADMIN = "ADMIN",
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
