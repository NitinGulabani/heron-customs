enum ErrorSource {
  HTTP = "HTTP",
  DATABASE = "DATABASE",
  PAYMENT = "PAYMENT",
  STORAGE = "STORAGE",
  MAIL = "MAIL",
  SYSTEM = "SYSTEM",
}

enum UserRole {
  DECLARANT = "DECLARANT",
  BROKER = "BROKER",
  ADMIN = "ADMIN",
}

enum Platform {
  WEB = "web",
  APP = "app",
}

enum ENVIRONMENT {
  DEVELOPMENT = "development",
  STAGING = "staging",
  PRODUCTION = "production",
}

export { ErrorSource, Platform, UserRole, ENVIRONMENT };
