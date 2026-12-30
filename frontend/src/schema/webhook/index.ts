import { z } from "zod";

import { WebhookEvent } from "@/enums/webhook";

const webhookSchema = z.object({
  // The server also checks that it leads to a public address
  url: z
    .string()
    .trim()
    .max(2048, "The URL is too long")
    .refine((value) => /^https:\/\//i.test(value) && URL.canParse(value), {
      error: "Enter a full URL that starts with https://",
    }),
  events: z.array(z.enum(WebhookEvent)).min(1, "Choose at least one event"),
});

type WebhookValues = z.infer<typeof webhookSchema>;

export { webhookSchema };
export type { WebhookValues };
