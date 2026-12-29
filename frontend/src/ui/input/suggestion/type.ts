import { variantMap } from "./constant";

type SuggestVariant = keyof typeof variantMap;

type SuggestProps = {
  message?: string;
  variant?: SuggestVariant;
  className?: string;
};

export type { SuggestProps, SuggestVariant };
