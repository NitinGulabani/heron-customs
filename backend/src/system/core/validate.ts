import { ZodError, ZodSchema } from "zod";
import { Validation } from "@/exceptions";

export const validate = <T>(schema: ZodSchema<T>, data: unknown): T => {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof ZodError) {
      const errors: Record<string, string> = {};

      for (const issue of error.issues) {
        const key = issue.path.join(".");
        if (!errors[key]) {
          errors[key] = issue.message;
        }
      }

      throw new Validation(errors);
    }

    throw error;
  }
};
