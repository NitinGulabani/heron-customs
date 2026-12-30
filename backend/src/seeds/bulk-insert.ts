import { Prisma } from "@/generated/prisma/client";
import { getTransaction } from "@/providers/database";

type ColumnType = "number" | "text" | "date" | "json";

type Table<Row> = {
  name: string;
  columns: { [Field in keyof Row]?: [column: string, type: ColumnType] };
};

// Text also carries decimals and enums, so they stay exact
const SQL_TYPES: Record<ColumnType, string> = {
  number: "INT UNSIGNED",
  text: "VARCHAR(2000)",
  date: "DATETIME(3)",
  json: "LONGTEXT", // a JSON column would turn a missing value into the word null
};

const toCell = (value: unknown, type: ColumnType) => {
  if (value === null || value === undefined) return null;
  if (type === "json") return JSON.stringify(value);
  if (value instanceof Date) return value.toISOString().replace("T", " ").replace("Z", "");
  return typeof value === "boolean" ? Number(value) : value;
};

// Sends all rows as one parameter. createMany sends every value on its own,
// which is about four times slower.
const bulkInsert = async <Row extends object>({ name, columns }: Table<Row>, rows: Row[]) => {
  const client = getTransaction();
  if (!client) throw new Error("bulkInsert must be called in a transaction");
  if (!rows.length) return;

  const fields = Object.keys(columns) as (keyof Row)[];
  const definitions = fields.map((field) => {
    const [column, type] = columns[field] ?? [];
    if (!column || !type) throw new Error(`No column for ${String(field)}`);
    return { field, column, type };
  });
  // A field without a column would be lost without anyone noticing
  for (const field of Object.keys(rows[0])) {
    if (!(field in columns)) throw new Error(`The ${name} table has no column for ${field}`);
  }

  const json = JSON.stringify(
    rows.map((row) => definitions.map(({ field, type }) => toCell(row[field], type))),
  );
  const names = definitions.map(({ column }) => column).join(", ");
  const paths = definitions
    .map(({ column, type }, index) => `${column} ${SQL_TYPES[type]} PATH '$[${index}]' ERROR ON ERROR`)
    .join(", ");

  await client.$executeRaw`
    INSERT INTO ${Prisma.raw(name)} (${Prisma.raw(names)})
    SELECT ${Prisma.raw(names)}
    FROM JSON_TABLE(${json}, '$[*]' COLUMNS (${Prisma.raw(paths)})) AS batch`;
};

export { bulkInsert };
export type { Table };
