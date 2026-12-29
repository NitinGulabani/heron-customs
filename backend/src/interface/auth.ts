interface LoginRequest {
  email: string;
  password: string;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

export type { LoginRequest, RefreshTokenRequest };
