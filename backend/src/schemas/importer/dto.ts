import { z } from "zod";
import { createSchema, updateSchema } from "./importer.schema";

type CreateImporterDto = z.infer<typeof createSchema>;
type UpdateImporterDto = z.infer<typeof updateSchema>;

export type { CreateImporterDto, UpdateImporterDto };
