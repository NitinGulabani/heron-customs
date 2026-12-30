const apiKeyMessages = {
  create: "API key created. Copy it now, because it is not shown again.",
  list: "API keys fetched successfully",
  revoke: "API key revoked",
  notFound: "API key not found",
  missing: "Send your API key in the Authorization header: Bearer <key>",
  invalid: "This API key is not valid, or it was revoked",
  readOnly: "This API key is read-only",
  tooMany: (limit: number) => `Too many requests. This key can make ${limit} requests a minute.`,
  cursor: "Use the nextCursor of an earlier answer",
  changedSince: "Use a date and time with a timezone, such as 2026-12-30T10:00:00Z",
};

export default apiKeyMessages;
