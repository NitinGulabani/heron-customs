import { z } from "zod";

import { loginSchema, refreshTokenSchema } from "./auth.schema";

type LoginDto = z.infer<typeof loginSchema>;
type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;

export type { LoginDto, RefreshTokenDto };
