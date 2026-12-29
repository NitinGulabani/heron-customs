import { UIStatus } from "@/types/ui";

type UseMessageOptions = {
  timeoutMs?: number;
};

type MessagePayload = {
  status: UIStatus;
  text: string;
};

type ApiMessage = any;
export type { UseMessageOptions, MessagePayload, ApiMessage };
