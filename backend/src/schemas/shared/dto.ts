import { z } from "zod";

import {
  idSchema,
  passwordSchema,
  emailSchema,
  statusSchema,
  paginationSchema,
  searchSchema,
} from "./shared.schema";

type IdDto = z.infer<typeof idSchema>;
type PasswordDto = z.infer<typeof passwordSchema>;
type EmailDto = z.infer<typeof emailSchema>;
type StatusDto = z.infer<typeof statusSchema>;
type PaginationDto = z.infer<typeof paginationSchema>;
type SearchDto = z.infer<typeof searchSchema>;

export type { IdDto, PasswordDto, EmailDto, StatusDto, PaginationDto, SearchDto };
