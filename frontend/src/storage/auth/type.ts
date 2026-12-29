import { IDBPDatabase } from "idb";

import { AuthType } from "@/enums/auth";
import { Phone } from "@/types/user";

type AuthTokens = {
  accessToken: string | null;
  refreshToken: string | null;
};

type VerificationSession = {
  type: AuthType;
  id: number;
  phone: Phone;
  redirectTo: string;
  endpointKey: string;
};

type AuthDatabase = IDBPDatabase;

export type { AuthDatabase, AuthTokens, VerificationSession };
