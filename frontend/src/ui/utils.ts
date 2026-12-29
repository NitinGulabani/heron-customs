type Option = {
  label: string;
  value: string | number;
};

const formatLabel = (key: string) =>
  key
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const toOptions = (input: any): Option[] => {
  if (!input) return [];

  // 🔹 Case 1: Array
  if (Array.isArray(input)) {
    return input.map((item) => {
      // primitive array
      if (typeof item === "string" || typeof item === "number") {
        return {
          value: item,
          label: formatLabel(String(item)),
        };
      }

      // object array (best guess fallback)
      if (typeof item === "object" && item !== null) {
        const value = item.value ?? item.id ?? item.key ?? JSON.stringify(item);

        const label = item.label ?? item.name ?? item.title ?? String(value);

        return { value, label };
      }

      return {
        value: item,
        label: String(item),
      };
    });
  }

  // 🔹 Case 2: Object / Enum
  return Object.keys(input)
    .filter((k) => isNaN(Number(k))) // removes reverse enum keys
    .map((key) => {
      const value = input[key];

      // enum or primitive map
      if (typeof value === "string" || typeof value === "number") {
        return {
          value,
          label: formatLabel(key),
        };
      }

      // object map
      return {
        value: key,
        label: String(value),
      };
    });
};
//  const toSeverity = (status: string): string | null => {
//       return STATUS_SEVERITY[status] ?? null;
// };
export { toOptions };
