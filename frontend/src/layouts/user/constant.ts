import { MenuItem } from "./type";

const MENU_ITEMS: MenuItem[] = [
  {
    label: "Dashboard",
    icon: "dashboard",
    href: "dashboard",
    role: ["DECLARANT", "BROKER", "ADMIN"],
  },
  {
    label: "Users",
    icon: "users",
    href: "users",
    permission: "user.view",
    role: ["BROKER", "ADMIN"],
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
