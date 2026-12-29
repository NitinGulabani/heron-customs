import { variantMap } from "./constant";

type StatusKey = keyof typeof variantMap;
type MessageProps = {
  text: string | null;
  status?: StatusKey | null;
  style?: React.CSSProperties;
  className?: string;
};

export type { MessageProps };
