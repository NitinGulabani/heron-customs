import { prisma } from "@/config/database";
import { Prisma } from "@/generated/prisma/client";
import type { ConditionDto } from "@/schemas/approval-rule";

// The same answers as matchesRule in lib/approval, as SQL, because reading
// 200,000 declarations into Node to ask each one would be slow. Change them
// together: a test compares them.
//
// A value that is still missing is NULL, and so is the answer of its condition.
// Such a declaration only counts when the other conditions already decide.

type MatchParams = {
  organisationId: number;
  baseCurrency: string;
  matchType: "AND" | "OR";
  conditions: ConditionDto[];
};

// What submitting saves as the converted value. Declarations that can still
// change get the current rate, because submitting them converts again. The rate
// is a subquery, because a join would look for it in every row.
const baseValueOf = (baseCurrency: string) => Prisma.sql`(CASE
  WHEN d.status NOT IN ('RECEIVED', 'RETURNED')
    THEN CASE WHEN d.base_currency = ${baseCurrency} THEN d.base_value END
  WHEN d.currency = ${baseCurrency} THEN d.total_value
  ELSE ROUND(d.total_value * (
    SELECT r.rate FROM exchange_rates r
    WHERE r.organisation_id = d.organisation_id AND r.currency = d.currency
      AND r.month = DATE_FORMAT(d.invoice_date, '%Y-%m')), 2)
END)`;

const compareWith = (
  column: Prisma.Sql,
  { operator, value }: ConditionDto,
  toSql: (value: string | number) => Prisma.Sql = (item) => Prisma.sql`${item}`,
) => {
  const values = [value].flat().map(toSql);
  switch (operator) {
    case "EQUALS":
    case "ONE_OF":
      return Prisma.sql`${column} IN (${Prisma.join(values)})`;
    case "NOT_EQUALS":
      return Prisma.sql`${column} NOT IN (${Prisma.join(values)})`;
    case "GREATER_THAN":
      return Prisma.sql`${column} > ${values[0]}`;
    case "LESS_THAN":
      return Prisma.sql`${column} < ${values[0]}`;
  }
};

const isChapter = ({ field }: ConditionDto) => field === "TARIFF_CHAPTER";

// "has_0" says whether any goods line answers the first condition
const answerOf = (index: number) => Prisma.raw(`has_${index}`);

// Reads the goods lines once, however many conditions look at them. A separate
// subquery for each condition took minutes with 20 of them.
const joinChapters = ({ organisationId, conditions }: MatchParams) => {
  if (!conditions.some(isChapter)) return Prisma.empty;

  const answers = conditions.flatMap((condition, index) => {
    if (!isChapter(condition)) return [];
    const wanted: ConditionDto =
      condition.operator === "NOT_EQUALS" ? { ...condition, operator: "EQUALS" } : condition;
    return Prisma.sql`MAX(${compareWith(Prisma.sql`LEFT(l.hs_code, 2)`, wanted)}) AS ${answerOf(index)}`;
  });

  return Prisma.sql`LEFT JOIN (
    SELECT l.declaration_id, MAX(l.hs_code IS NULL) AS is_incomplete, ${Prisma.join(answers)}
    FROM goods_lines l
    WHERE l.organisation_id = ${organisationId}
    GROUP BY l.declaration_id
  ) AS codes ON codes.declaration_id = d.id`;
};

const matchCondition = (condition: ConditionDto, index: number, baseCurrency: string) => {
  switch (condition.field) {
    // As decimals: MySQL would compare text with a decimal as floats
    case "VALUE":
      return compareWith(
        baseValueOf(baseCurrency),
        condition,
        (value) => Prisma.sql`CAST(${value} AS DECIMAL(18, 2))`,
      );
    case "GROSS_WEIGHT":
      return compareWith(
        Prisma.sql`d.gross_weight_kg`,
        condition,
        (value) => Prisma.sql`CAST(${value} AS DECIMAL(14, 3))`,
      );
    case "ORIGIN_COUNTRY":
      return compareWith(Prisma.sql`d.origin_country`, condition);
    case "IMPORTER":
      return compareWith(Prisma.sql`d.importer_id`, condition);
    case "TARIFF_CHAPTER":
      return condition.operator === "NOT_EQUALS"
        ? // Every line needs a code before it is sure that none has the chapter
          Prisma.sql`(codes.${answerOf(index)} = 0 AND codes.is_incomplete = 0)`
        : Prisma.sql`codes.${answerOf(index)} = 1`;
  }
};

type MatchRow = { id: bigint; baseValue: string | null; total: bigint };

// The newest first, as in the list. The value is text, to stay exact. The count
// comes with the rows, so that the declarations are read only once.
const findMatches = async (params: MatchParams & { limit: number }) => {
  const { organisationId, baseCurrency, matchType, conditions, limit } = params;
  const matches = conditions.map((item, index) => matchCondition(item, index, baseCurrency));

  const rows = await prisma.$queryRaw<MatchRow[]>`
    SELECT d.id, CAST(${baseValueOf(baseCurrency)} AS CHAR) AS baseValue, found.total
    FROM (
      SELECT d.id, COUNT(*) OVER () AS total
      FROM declarations d ${joinChapters(params)}
      WHERE d.organisation_id = ${organisationId}
        AND (${Prisma.join(matches, matchType === "AND" ? " AND " : " OR ")})
      ORDER BY d.created_at DESC, d.id DESC
      LIMIT ${limit}
    ) AS found
    JOIN declarations d ON d.id = found.id
    ORDER BY d.created_at DESC, d.id DESC`;

  return {
    total: Number(rows[0]?.total ?? 0),
    matches: rows.map(({ id, baseValue }) => ({ id: Number(id), baseValue })),
  };
};

export { findMatches };
