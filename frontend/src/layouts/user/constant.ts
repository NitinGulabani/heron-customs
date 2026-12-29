import { MenuItem } from "./type";

const MENU_ITEMS: MenuItem[] = [
  {
    label: "Dashboard",
    icon: "dashboard",
    href: "dashboard",
    permission: "dashboard.view",
    role: ["admin", "staff"],
  },
  {
    label: "Inquiries",
    icon: "inbox",
    href: "inquiries",
    permission: "inquiry.view",
    role: ["super-admin"],
  },
  {
    label: "Staff",
    icon: "user",
    href: "staff",
    permission: "staff.view",
    role: ["admin", "staff"],
  },
  {
    label: "Role & Permission",
    icon: "rolePermission",
    children: [
      {
        label: "Role",
        icon: "role",
        href: "roles",
        permission: "role.view",
      },
      {
        label: "Job Role",
        icon: "briefcase",
        href: "jobRoles",
        permission: "jobRole.view",
      },
      {
        label: "Assign",
        icon: "assign",
        href: "assign",
        permission: "permission.assign",
      },
    ],
  },
  {
    label: "Company",
    icon: "company",
    href: "company",
    permission: "company.view",
  },
  {
    label: "Branch",
    icon: "branch",
    href: "branch",
    permission: "branch.view",
  },
  {
    label: "Quotations",
    icon: "clipboard",
    href: "quotation",
    permission: "quotation.view",
  },
  {
    label: "Units",
    icon: "architecture",
    href: "units",
    permission: "unit.view",
  },
  {
    label: "Inventory",
    icon: "inventory",
    href: "inventory",
    permission: "inventory.view",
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
