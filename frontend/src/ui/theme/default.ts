import type { ThemeConfig } from "./type";

const defaultTheme: ThemeConfig = {
  mode: "light",

  chart: {
    line: "var(--chart-line)",
    fill: "var(--chart-fill)",
  },

  colors: {
    background: "bg-background",
    foreground: "text-foreground",
    primary: "bg-primary",
    primaryForeground: "text-primary-foreground",
    border: "border-border",
    muted: "bg-muted",
    mutedForeground: "text-muted-foreground",
    status: {
      pending: "text-amber-400",
      warning: "text-yellow-400",
      success: "text-primary",
      info: "text-blue-400",
      error: "text-red-400",
      ban: "text-rose-500",
      cancel: "text-slate-400",
    },
  },

  icons: {
    status: {
      base: {
        success: "success",
        warning: "warning",
        error: "error",
        info: "info",
        ban: "ban",
        cancel: "cancel",
        pending: "pending",
      },
    },
    mode: {
      light: "sun",
      dark: "moon",
    },
  },

  button: {
    variant: "primary",
    status: "default",
    radius: "default",
    size: "md",
    align: "center",
    hoverEffect: "none",
    fullWidth: false,
    type: "button",
    iconPosition: "left",
    iconClassName: "",
  },

  iconButton: {
    size: "md",
    className: "",
    iconClassName: "",
    variant: "primary",
  },

  input: {
    className: "w-full bg-background text-foreground border border-border",
    iconClassName: "text-muted-foreground",
  },

  textarea: {
    className: "w-full bg-background text-foreground border border-border",
  },

  switch: {
    onClassName: "bg-primary",
    offClassName: "bg-muted",
    thumbClassName: "bg-background",
    labelClassName: "text-foreground",
  },

  select: {
    className: "bg-background text-foreground border border-border",
  },

  calendar: {
    className: "bg-background text-foreground border border-border",
  },

  modal: {
    overlayClassName: "bg-background/80",
    closeClassName: "bg-foreground/40 text-background",
    formClassName: "bg-background text-foreground border border-border",
    detailClassName: "bg-background text-foreground border border-border",
  },

  alert: {
    overlayClassName: "bg-foreground/45 backdrop-blur-[2px]",

    panelClassName: "bg-background text-foreground border border-border rounded-md shadow-card",
  },

  toast: {
    className: "bg-foreground text-background",
  },

  tooltip: {
    dark: "bg-foreground text-background",
    light: "bg-background text-foreground border border-border",
  },

  badge: {
    className: "",
  },

  skeleton: {
    className: "bg-muted animate-pulse rounded",
  },

  empty: {
    className: "text-muted-foreground",
  },

  loader: {
    className: "shrink-0",
  },

  pagination: {
    textClassName: "text-muted-foreground",
    buttonClassName: "border border-border hover:bg-muted",
    activeClassName: "bg-foreground text-background",
    inactiveClassName: "border border-border hover:bg-muted hover:text-foreground",
  },

  table: {
    headerClassName: "bg-muted text-foreground border-b border-border",
    bodyClassName: "divide-y divide-border bg-background",
    rowClassName: "hover:bg-muted",
    cellClassName: "text-foreground",
  },

  tab: {
    className: "bg-background border border-border",
    titleClassName: "text-foreground",
    descriptionClassName: "text-muted-foreground",
  },

  detail: {
    iconClassName: "text-muted-foreground",
    labelClassName: "text-muted-foreground",
    valueClassName: "text-foreground",
  },

  section: {
    className: "border border-border bg-background",
  },

  message: {
    className: "bg-muted text-foreground",
  },
};

export { defaultTheme };
