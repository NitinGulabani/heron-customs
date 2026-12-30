import { NewApiKeyType } from "@/types/api-key";

type ApiKeyFormProps = {
  onCreated: (apiKey: NewApiKeyType) => void;
};

type ApiKeyFormModalProps = {
  open: boolean;
  close: () => void;
};

export type { ApiKeyFormProps, ApiKeyFormModalProps };
