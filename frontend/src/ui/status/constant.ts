import { ColorType } from "./type";

const DEFAULT_COLOR_CONFIG: Record<string, ColorType> = {
  yellow: {
    bg: "bg-yellow-400/10",
    text: "text-yellow-400",
    border: "border-yellow-400/20",
  },
  green: {
    bg: "bg-emerald-400/10",
    text: "text-emerald-400",
    border: "border-emerald-400/20",
  },
  red: {
    bg: "bg-red-400/10",
    text: "text-red-400",
    border: "border-red-400/20",
  },
  blue: {
    bg: "bg-blue-400/10",
    text: "text-blue-400",
    border: "border-blue-400/20",
  },
  gray: {
    bg: "bg-neutral-400/10",
    text: "text-neutral-400",
    border: "border-neutral-400/20",
  },
};

const STATUS_CONFIG_MAP: Record<string, Record<string, { text: string; bg: string }>> = {};

export { DEFAULT_COLOR_CONFIG, STATUS_CONFIG_MAP };
