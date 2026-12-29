import { resource } from "../../helper/endpoint";

const notification = resource({ actions: { create: false, update: false, import: false, export: false } });

export { notification };
