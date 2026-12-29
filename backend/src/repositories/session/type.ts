import { FindParams } from "@/types/api/repository";

type FindSessionByTokenHashParams = FindParams & {
  tokenHash: string;
};

export type { FindSessionByTokenHashParams };
