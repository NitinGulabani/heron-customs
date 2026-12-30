import { z } from "zod";
import { createSchema, updateSchema } from "./exchange-rate.schema";

type CreateExchangeRateDto = z.infer<typeof createSchema>;
type UpdateExchangeRateDto = z.infer<typeof updateSchema>;

export type { CreateExchangeRateDto, UpdateExchangeRateDto };
