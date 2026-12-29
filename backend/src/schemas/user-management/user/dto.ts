import { z } from "zod";

import {
  createSchema,
  userQuerySchema,
  listSchema,
  searchFilterSchema,
  updateSchema,
  updateStatusSchema,
} from "./user.schema";

type CreateUserDto = z.infer<typeof createSchema>;
type UserQueryDto = z.infer<typeof userQuerySchema>;
type ListUserDto = z.infer<typeof listSchema>;
type SearchFilterUserDto = z.infer<typeof searchFilterSchema>;
type UpdateUserDto = z.infer<typeof updateSchema>;
type UpdateStatusUserDto = z.infer<typeof updateStatusSchema>;

export type {
  CreateUserDto,
  UserQueryDto,
  ListUserDto,
  SearchFilterUserDto,
  UpdateUserDto,
  UpdateStatusUserDto,
};
