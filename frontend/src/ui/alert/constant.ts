import type { ButtonVariant } from "../button/type";
import { IconKey } from "../icon";
import { AlertType } from "./type";
const ICONS: Record<AlertType, IconKey> = {
  warning: "warning",
  success: "success",
  info: "information",
  error: "error",
};

const ICON_COLORS: Record<AlertType, string> = {
  warning: "text-warning",
  success: "text-success",
  info: "text-info",
  error: "text-danger",
};

const CONFIRM_VARIANT: Record<AlertType, ButtonVariant> = {
  warning: "danger",
  success: "primary",
  info: "primary",
  error: "danger",
};

export { ICONS, ICON_COLORS, CONFIRM_VARIANT };
