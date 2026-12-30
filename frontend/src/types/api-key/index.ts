import { ApiAccess } from "@/enums/api-key";

type ApiKeyType = {
  id: number;
  name: string;
  /** The start of the key, to recognise it. */
  prefix: string;
  access: ApiAccess;
  createdAt: string;
  revokedAt: string | null;
};

/** Only the answer to creating a key has the key itself. */
type NewApiKeyType = ApiKeyType & { key: string };

export type { ApiKeyType, NewApiKeyType };
