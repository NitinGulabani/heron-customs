import { ExchangeRateType } from "@/types/master";

type ExchangeRateFormProps = {
  data?: ExchangeRateType | null;
  close: () => void;
};

type ExchangeRateFormModalProps = ExchangeRateFormProps & {
  open: boolean;
};

export type { ExchangeRateFormProps, ExchangeRateFormModalProps };
