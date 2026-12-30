import { Forbidden, RateLimit, Unauthorized } from "@/exceptions";
import apiKeyMessages from "@/messages/api-key";
import { ApiKeyService } from "@/services/api-key";
import { countRequest } from "@/services/api-key/rate-limit";
import { RequestContext } from "@/types/system";

// For partners: checks the key, its request rate and its access
const apiKey = async (context: RequestContext) => {
  const { req, res, permission } = context;
  const key = /^Bearer +(\S+)$/i.exec(req.headers.authorization ?? "")?.[1];
  if (!key) throw new Unauthorized(apiKeyMessages.missing);

  const partner = await ApiKeyService.authenticate(key);

  const { limit, remaining, resetSeconds, isExceeded } = await countRequest(partner.id);
  res.set({
    "RateLimit-Limit": String(limit),
    "RateLimit-Remaining": String(remaining),
    "RateLimit-Reset": String(resetSeconds),
  });
  if (isExceeded) {
    res.set("Retry-After", String(resetSeconds));
    throw new RateLimit(apiKeyMessages.tooMany(limit));
  }

  // Every endpoint that does not say it only reads needs write access
  if (permission !== "api.read" && partner.access !== "READ_WRITE") {
    throw new Forbidden(apiKeyMessages.readOnly);
  }

  context.apiKey = partner;
};

export default apiKey;
