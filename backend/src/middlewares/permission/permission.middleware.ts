import { Forbidden, Unauthorized } from "@/exceptions";
import { permissionsForRole } from "@/config/permission";
import { RequestContext } from "@/types/system";

const permission = async (context: RequestContext) => {
  if (context.ignorePermission) {
    return;
  }

  if (!context.user) {
    throw new Unauthorized("Unauthorized user access");
  }

  if (!context.permission) {
    return;
  }

  const granted = permissionsForRole(context.user.role);

  if (!granted.includes(context.permission)) {
    throw new Forbidden("Permission not granted");
  }
};

export default permission;
