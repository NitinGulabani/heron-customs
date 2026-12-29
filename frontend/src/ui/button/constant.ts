const variantMap = {
  primary: `
        bg-primary
        text-primary-foreground
        hover:bg-primary/90
    `,

  secondary: `
        bg-secondary
        text-secondary
        hover:bg-secondary/90
        dark:text-primary
    `,

  accent: `
        bg-accent
        text-black
        hover:bg-accent/90
    `,

  outline: `
        border
        border-secondary
        dark:border-primary
        text-secondary
        hover:bg-primary-foreground
        dark:text-primary
        hover:text-white
        
        dark:hover:bg-primary/90
        dark:hover:text-primary-foreground
    `,

  success: `
        bg-primary
        text-primary
        border
        border-primary
    `,

  ghost: `
        text-primary
        hover:bg-primary
    `,
  cancel: `
    border
    border-muted
    text-background
    bg-muted-foreground dark:bg-muted-background
    hover:bg-secondary/80
    hover:text-dark-gray
`,
  danger: `
        bg-red-600
        text-white
        hover:bg-red-700
    `,
  text: `
     bg-transparent border-0  !p-0
    `,

  link: `
  bg-transparent border-0 text-gray !underline hover:text-gray/80 !p-0`,
};

const radiusMap = {
  default: "rounded",
  pill: "rounded-full",
  square: "rounded-none",
  medium: "rounded-md",
  large: "rounded-lg",
  small: "rounded-xs",
};

const statusMap = {
  default: "",

  success: `
        bg-green-600
        hover:bg-green-700
        text-white
    `,

  warning: `
        bg-accent
        hover:bg-accent/90
        text-black
    `,

  danger: `
        bg-red-600
        hover:bg-red-700
        text-white
    `,

  info: `
        bg-sky-600
        hover:bg-sky-700
        text-white
    `,
};

const sizeMap: Record<string, string> = {
  xs: "px-3 text-sm h-8 gap-1",
  sm: "px-4 py-1.5 text-sm gap-1.5",
  md: "px-4 h-10 text-sm gap-2",
  lg: "px-5 py-3 text-base gap-2.5",
};

const iconSizeMap = {
  xs: { button: "h-6 w-6", icon: "text-xs" },
  sm: { button: "h-8 w-8", icon: "text-base" },
  md: { button: "h-10 w-10", icon: "text-base" },
  lg: { button: "h-12 w-12", icon: "text-lg" },
  xl: { button: "h-14 w-14", icon: "text-xl" },
} as const;

const alignMap = {
  start: "justify-start text-left",
  center: "justify-center",
  end: "justify-end",
};

const hoverEffectMap = {
  none: "",

  underline: `
    before:absolute
    before:left-0
    before:-bottom-1
    before:h-0.5
    before:w-full
    before:origin-left
    before:scale-x-0
    before:bg-current
    before:transition-transform
    before:duration-200
    hover:before:scale-x-100
  `,

  background: `
    transition-colors
    duration-200
    hover:bg-secondary
  `,

  scale: `
    transition-transform
    duration-200
    hover:scale-105
  `,
} as const;

const activeEffectMap = {
  underline: "before:scale-x-100",
  background: "bg-secondary",
  scale: "scale-105",
};
export {
  variantMap,
  radiusMap,
  statusMap,
  sizeMap,
  iconSizeMap,
  alignMap,
  hoverEffectMap,
  activeEffectMap,
};
