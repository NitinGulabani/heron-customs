// types.ts
type ResponseParams = {
  message: string;
  data?: any;
  error?: any;
  errors?: any;
  status?: number;
  cookies?: any;
  headers?: Record<string, string>;
  isSend?: boolean;

  // Pagination (optional)
  total?: number;
  page?: number;
  limit?: number;
  tokens?: { accessToken: string; refreshToken: string };
};

export type { ResponseParams };
