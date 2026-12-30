import { z } from "zod";
import { createSchema, updateSchema } from "./port.schema";

type CreatePortDto = z.infer<typeof createSchema>;
type UpdatePortDto = z.infer<typeof updateSchema>;

export type { CreatePortDto, UpdatePortDto };
