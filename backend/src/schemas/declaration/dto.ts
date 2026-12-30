import { z } from "zod";
import {
  approveSchema,
  clearSchema,
  createSchema,
  filtersSchema,
  holdSchema,
  listSchema,
  lodgeSchema,
  reassignSchema,
  rejectSchema,
  returnSchema,
  submitSchema,
  updateSchema,
} from "./declaration.schema";

type CreateDeclarationDto = z.infer<typeof createSchema>;
type UpdateDeclarationDto = z.infer<typeof updateSchema>;
type SubmitDeclarationDto = z.infer<typeof submitSchema>;
type ApproveDeclarationDto = z.infer<typeof approveSchema>;
type ReturnDeclarationDto = z.infer<typeof returnSchema>;
type RejectDeclarationDto = z.infer<typeof rejectSchema>;
type ReassignDeclarationDto = z.infer<typeof reassignSchema>;
type ListDeclarationsDto = z.infer<typeof listSchema>;
type DeclarationFiltersDto = z.infer<typeof filtersSchema>;
type LodgeDeclarationDto = z.infer<typeof lodgeSchema>;
type HoldDeclarationDto = z.infer<typeof holdSchema>;
type ClearDeclarationDto = z.infer<typeof clearSchema>;

export type {
  CreateDeclarationDto,
  UpdateDeclarationDto,
  SubmitDeclarationDto,
  ApproveDeclarationDto,
  ReturnDeclarationDto,
  RejectDeclarationDto,
  ReassignDeclarationDto,
  ListDeclarationsDto,
  DeclarationFiltersDto,
  LodgeDeclarationDto,
  HoldDeclarationDto,
  ClearDeclarationDto,
};
