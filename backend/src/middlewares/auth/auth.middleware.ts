import { Unauthorized } from "@/exceptions";
import { authenticate } from "@/services/auth/authenticate";
import { RequestContext } from "@/types/system";

const auth = async (context: RequestContext) => {
  const { req } = context;

  const bearerToken = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.replace("Bearer ", "")
    : null;

  if (!bearerToken) {
    throw new Unauthorized("Unauthorized user access");
  }

  const { user, auth } = await authenticate(bearerToken);

  context.user = user;
  context.auth = auth;
  context.token = bearerToken;
};

export default auth;
