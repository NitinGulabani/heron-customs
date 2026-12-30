import { z } from "zod";
import { createSchema } from "./declaration.schema";

type CreateDeclarationDto = z.infer<typeof createSchema>;

export type { CreateDeclarationDto };
