import { z } from "zod";
import { createSchema, updateSchema } from "./declaration.schema";

type CreateDeclarationDto = z.infer<typeof createSchema>;
type UpdateDeclarationDto = z.infer<typeof updateSchema>;

export type { CreateDeclarationDto, UpdateDeclarationDto };
