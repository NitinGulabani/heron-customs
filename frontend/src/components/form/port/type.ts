import { PortType } from "@/types/master";

type PortFormProps = {
  data?: PortType | null;
  close: () => void;
};

type PortFormModalProps = PortFormProps & {
  open: boolean;
};

export type { PortFormProps, PortFormModalProps };
