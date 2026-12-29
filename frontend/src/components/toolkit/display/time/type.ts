type TimeMode = "time" | "elapsed";

type TimeProps = {
  value?: string | Date | null;
  mode?: TimeMode;
  className?: string;
};

export type { TimeProps, TimeMode };
