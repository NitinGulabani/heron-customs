import { Option, SelectOption } from "@/ui/input";

const formatLabel = (key: string) =>
  key
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const toOptions = (
  input: any,
  options: {
    capitalize?: boolean;
    reverse?: boolean;
  } = {},
): SelectOption[] => {
  const { capitalize = true, reverse = false } = options;

  if (!input) return [];

  // Case 1: Array
  if (Array.isArray(input)) {
    return input.map((item) => {
      // Primitive array
      if (typeof item === "string" || typeof item === "number") {
        return {
          value: item,
          label: capitalize ? formatLabel(String(item)) : String(item),
        };
      }

      // Object array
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

  // Case 2: Object / Enum
  return Object.keys(input)
    .filter((key) => isNaN(Number(key)))
    .map((key) => {
      const value = input[key];

      // Reverse:
      // key   -> value
      // value -> label
      if (reverse) {
        return {
          value: key,
          label: String(value),
        };
      }

      // Normal enum / primitive map
      if (typeof value === "string" || typeof value === "number") {
        return {
          value,
          label: capitalize ? formatLabel(key) : key,
        };
      }

      // Object map
      return {
        value: key,
        label: String(value),
      };
    });
};

export { toOptions };
