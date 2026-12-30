import { z } from "zod";
import {
  approveSchema,
  createSchema,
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

export type {
  CreateDeclarationDto,
  UpdateDeclarationDto,
  SubmitDeclarationDto,
  ApproveDeclarationDto,
  ReturnDeclarationDto,
  RejectDeclarationDto,
  ReassignDeclarationDto,
};
