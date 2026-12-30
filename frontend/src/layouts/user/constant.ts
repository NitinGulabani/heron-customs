import { MenuItem } from "./type";

const MENU_ITEMS: MenuItem[] = [
  {
    label: "Dashboard",
    icon: "dashboard",
    href: "dashboard",
    role: ["DECLARANT", "BROKER", "ADMIN"],
  },
  {
    label: "Declarations",
    icon: "fileText",
    href: "declaration",
    permission: "declaration.view",
  },
  {
    label: "Importers",
    icon: "business",
    href: "importers",
    permission: "importer.view",
  },
  {
    label: "Ports",
    icon: "location",
    href: "ports",
    permission: "port.view",
  },
  {
    label: "Exchange Rates",
    icon: "currency",
    href: "exchangeRates",
    permission: "exchangeRate.view",
  },
  {
    label: "Approval Rules",
    icon: "clipboardCheck",
    href: "approvalRules",
    permission: "approvalRule.view",
  },
  {
    label: "API Keys",
    icon: "connect",
    href: "apiKeys",
    permission: "apiKey.view",
  },
  {
    label: "Webhooks",
    icon: "link",
    href: "webhooks",
    permission: "webhook.view",
  },
  {
    label: "Reports",
    icon: "barChart",
    href: "reports",
    permission: "report.view",
  },
  {
    label: "Audit History",
    icon: "clipboard",
    href: "audit",
    permission: "audit.view",
  },
  {
    label: "Settings",
    icon: "settings",
    href: "settings",
    permission: "setting.view",
  },
  {
    label: "Users",
    icon: "users",
    href: "users",
    permission: "user.view",
  },
  {
    label: "Sessions",
    icon: "clock",
    href: "sessions",
    permission: "session.view",
    role: ["BROKER", "ADMIN"],
  },
];

const itemClass = (active: boolean, collapsed: boolean) =>
  [
    "flex w-full items-center rounded-full px-4 py-2.5 font-bold",
    collapsed ? "justify-center" : "gap-3",
    active
      ? "bg-primary text-primary-foreground"
      : "sidebar-item hover:bg-muted",
  ].join(" ");

export { MENU_ITEMS, itemClass };
