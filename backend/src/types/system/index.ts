import { Request, Response } from "express";
import { AuthToken, AuthUser, PartnerKey } from "@/types/auth";

type RequestContext = {
  moduleKey?: string;
  ignorePermission?: boolean;
  req: Request;
  res: Response;
  data: Record<string, unknown>;
  params: Record<string, string>;
  query: Record<string, unknown>;
  platform: "web" | "app";
  user: AuthUser | null;
  auth?: AuthToken | null;
  apiKey?: PartnerKey; // only under /api/v1
  token?: string;
  permission?: string;
  tokens?: { accessToken: string; refreshToken: string };
};

export type { RequestContext };
