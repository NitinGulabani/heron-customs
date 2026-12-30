import { z } from "zod";
import { updateSchema } from "./setting.schema";

type UpdateSettingDto = z.infer<typeof updateSchema>;

export type { UpdateSettingDto };
