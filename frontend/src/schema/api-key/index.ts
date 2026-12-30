import { z } from "zod";

import { ApiAccess } from "@/enums/api-key";

const apiKeySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(150),
  access: z.enum(ApiAccess, "Choose read-only or read-write"),
});

export { apiKeySchema };
