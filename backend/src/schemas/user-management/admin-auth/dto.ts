import { z } from "zod";

import { loginSchema } from "./admin-auth.schema";

type LoginDto = z.infer<typeof loginSchema>;

export type { LoginDto };
