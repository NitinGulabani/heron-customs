const convert = (value: unknown): unknown => {
  if (Array.isArray(value)) {
    return value.map(convert);
  }

  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value !== "string") {
    return value;
  }

  const normalized = value.trim();

  if (normalized === "true") {
    return true;
  }

  if (normalized === "false") {
    return false;
  }

  if (normalized === "null") {
    return null;
  }

  if (normalized === "undefined") {
    return undefined;
  }

  return value;
};

const convertToObject = <T extends Record<string, unknown>>(value: T): T => {
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, convert(item)])) as T;
};

export { convertToObject, convert };
