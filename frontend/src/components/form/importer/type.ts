import { ImporterType } from "@/types/master";

type ImporterFormProps = {
  data?: ImporterType | null;
  close: () => void;
};

type ImporterFormModalProps = ImporterFormProps & {
  open: boolean;
};

export type { ImporterFormProps, ImporterFormModalProps };
