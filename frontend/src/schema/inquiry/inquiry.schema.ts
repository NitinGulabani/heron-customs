import { z } from "zod";

/*
|--------------------------------------------------------------------------
| Create
|--------------------------------------------------------------------------
*/

const createSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .max(100, "Name cannot exceed 100 characters"),

    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Email is required")
      .email("Please enter a valid email address")
      .max(150, "Email cannot exceed 150 characters"),

    subject: z
      .string()
      .trim()
      .min(1, "Subject is required")
      .max(200, "Subject cannot exceed 200 characters"),

    message: z
      .string()
      .trim()
      .min(1, "Message is required")
      .max(5000, "Message cannot exceed 5000 characters"),
  })
  .strict();

export { createSchema };
