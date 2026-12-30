import { z } from "zod";
import {
  clearSchema,
  createSchema,
  declarationsSchema,
  holdSchema,
  pageSchema,
} from "./public-api.schema";

type PageDto = z.infer<typeof pageSchema>;
type PublicDeclarationsDto = z.infer<typeof declarationsSchema>;
type PublicCreateDto = z.infer<typeof createSchema>;
type PublicHoldDto = z.infer<typeof holdSchema>;
type PublicClearDto = z.infer<typeof clearSchema>;

export type { PageDto, PublicDeclarationsDto, PublicCreateDto, PublicHoldDto, PublicClearDto };
