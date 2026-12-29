const status = {
  success: "success",
  warning: "warning",
  error: "error",
  info: "info",
  ban: "ban",
  cancel: "cancel",
  pending: "pending",
} as const;

const visibility = {
  show: "eye",
  hide: "eyeOff",
} as const;

const sidebar = {
  open: "sidebarOpen",
  close: "sidebarClose",
} as const;

const folder = {
  open: "folderOpen",
  close: "folderClose",
  add: "folderPlus",
} as const;

const direction = {
  left: "arrowLeft",
  right: "arrowRight",
  up: "chevronUp",
  down: "chevronDown",
} as const;

const brand = {
  instagram: "fa6-brands:instagram",
  facebook: "fa6-brands:facebook-f",
  youtube: "fa6-brands:youtube",
  linkedIn: "fa6-brands:linkedin-in",
};

const contact = {
  mail: "lucide:mail",
  phone: "lucide:phone",
  location: "lucide:map-pin",
};
export { status, sidebar, folder, direction, visibility, brand, contact };
