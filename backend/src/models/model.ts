import { getTransaction } from "@/providers/database";

const model = <T extends object>(modelDelegate: T, name: string) => {
  return new Proxy(modelDelegate, {
    get(target, property) {
      if (property === "name") {
        return name.charAt(0).toUpperCase() + name.slice(1);
      }

      const tx = getTransaction();

      const source = tx
        ? ((tx as unknown as Record<string, T>)[name] ?? target)
        : target;

      const value = (source as Record<string | symbol, unknown>)[property];

      if (typeof value === "function") {
        return value.bind(source);
      }

      return value;
    },
  }) as T & { name: string };
};

export default model;
