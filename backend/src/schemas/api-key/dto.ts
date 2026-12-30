import { z } from "zod";
import { createSchema } from "./api-key.schema";

type CreateApiKeyDto = z.infer<typeof createSchema>;

export type { CreateApiKeyDto };
