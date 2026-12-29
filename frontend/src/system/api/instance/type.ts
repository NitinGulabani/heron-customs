import { InternalAxiosRequestConfig } from "axios";

type AuthenticatedRequestConfig = InternalAxiosRequestConfig & {
  authenticate?: boolean;
  /**
   * Request goes to a third-party host (presigned S3 URL, etc.).
   * No custom / auth headers may be sent there, see the request interceptor.
   */
  external?: boolean;
  _retry?: boolean;
};

type RefreshTokenResponse = {
  tokens?: {
    accessToken?: string;
    refreshToken?: string;
  };
};

export type { AuthenticatedRequestConfig, RefreshTokenResponse };
