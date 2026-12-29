import { ReactNode } from "react";
import { IconKey } from "../icon";
import type {
  ButtonType,
  ButtonVariant,
  ButtonStatus,
  ButtonRadius,
  ButtonSize,
  ButtonAlignment,
  ButtonHoverEffect,
  IconButtonSize,
} from "../button";
import { UploadConfig } from "../upload/type";

type ThemeMode = "light" | "dark";

type ThemeStatus =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "ban"
  | "cancel"
  | "pending";

type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

type StatusColorTheme = Record<ThemeStatus, string>;
type StatusIconTheme = Record<ThemeStatus, IconKey>;

type ColorTheme = {
  background: string;
  foreground: string;
  primary: string;
  primaryForeground: string;
  border: string;
  muted: string;
  mutedForeground: string;
  status: StatusColorTheme;
};

type IconTheme = {
  status: {
    base: StatusIconTheme;
  };
  mode: {
    light: IconKey;
    dark: IconKey;
  };
};

type ButtonTheme = {
  variant: ButtonVariant;
  status: ButtonStatus;
  radius: ButtonRadius;
  size: ButtonSize;
  align: ButtonAlignment;
  hoverEffect: ButtonHoverEffect;
  fullWidth: boolean;
  type: ButtonType;
  iconPosition: "left" | "right";
  iconClassName: string;
};

type IconButtonTheme = {
  size: IconButtonSize;
  className: string;
  iconClassName: string;
  variant: ButtonVariant;
};

type ClassTheme = {
  className: string;
};

type InputTheme = {
  className: string;
  iconClassName: string;
};

type SwitchTheme = {
  onClassName: string;
  offClassName: string;
  thumbClassName: string;
  labelClassName: string;
};

type ModalTheme = {
  overlayClassName: string;
  closeClassName: string;
  formClassName: string;
  detailClassName: string;
};

type AlertTheme = {
  overlayClassName: string;
  panelClassName: string;
};

type ToastTheme = {
  className: string;
};

type TooltipTheme = {
  dark: string;
  light: string;
};

type PaginationTheme = {
  textClassName: string;
  buttonClassName: string;
  activeClassName: string;
  inactiveClassName: string;
};

type TableTheme = {
  headerClassName: string;
  bodyClassName: string;
  rowClassName: string;
  cellClassName: string;
};

type TabTheme = {
  titleClassName: string;
  descriptionClassName: string;
  className: string;
};

type DetailTheme = {
  iconClassName: string;
  labelClassName: string;
  valueClassName: string;
};

type ChartTheme = {
  line: string;
  fill: string;
};

type ThemeConfig = {
  mode: ThemeMode;
  colors: ColorTheme;
  chart: ChartTheme;
  icons: IconTheme;
  button: ButtonTheme;
  iconButton: IconButtonTheme;
  input: InputTheme;
  textarea: ClassTheme;
  switch: SwitchTheme;
  select: ClassTheme;
  calendar: ClassTheme;
  modal: ModalTheme;
  alert: AlertTheme;
  toast: ToastTheme;
  tooltip: TooltipTheme;
  badge: ClassTheme;
  skeleton: ClassTheme;
  empty: ClassTheme;
  loader: ClassTheme;
  pagination: PaginationTheme;
  table: TableTheme;
  tab: TabTheme;
  detail: DetailTheme;
  section: ClassTheme;
  message: ClassTheme;
};

type ThemeApi<TSignature = unknown, TUpload = unknown> = ThemeConfig & {
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
  upload?: UploadConfig<TSignature, TUpload>;
};

type Theme = DeepPartial<ThemeConfig>;

type ThemeProviderProps<TSignature = unknown, TUpload = unknown> = {
  theme?: Theme;
  routes?: Record<string, string>;
  children: ReactNode;
  upload?: UploadConfig;
};

export type {
  ThemeProviderProps,
  Theme,
  ThemeConfig,
  ThemeApi,
  ThemeMode,
  ThemeStatus,
  ColorTheme,
  IconTheme,
  StatusColorTheme,
  StatusIconTheme,
  ButtonTheme,
  IconButtonTheme,
  ChartTheme,
};
