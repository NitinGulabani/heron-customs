import { schema } from "@/system/import";
import { permissionConfig } from "@/config/permission";

const { reports } = permissionConfig;

const validator = { query: schema("report.rangeSchema") };
const permission = reports.view.key;

const report = {
  lodgements: { method: "get", path: "lodgements", validator, permission },
  values: { method: "get", path: "values", validator, permission },
  clearance: { method: "get", path: "clearance", validator, permission },
  holds: { method: "get", path: "holds", validator, permission },
};

export { report };
