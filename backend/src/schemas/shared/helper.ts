import z from "zod";

const toEnum = <T extends Record<string, unknown>>(input: T) => z.enum(Object.keys(input) as [keyof T & string, ...(keyof T & string)[]]);

export { toEnum };
