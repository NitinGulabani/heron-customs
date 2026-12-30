import { prisma } from "@/config/database";
import { Prisma } from "@/generated/prisma/client";
import type { DayRange } from "@/lib/datetime";

// Everything is counted and added up by the database, from indexes that hold
// every column that is needed. Sums and averages come back as text, to stay exact.

type ReportParams = DayRange & { organisationId: number; timezone: string };

type DateColumn = "lodged_at" | "cleared_at" | "held_at";

// A declaration without the date is never in a report, also without a range
const inRange = (column: DateColumn, { organisationId, start, end }: ReportParams) => {
  const name = Prisma.raw(`d.${column}`);

  return Prisma.sql`d.organisation_id = ${organisationId}
    AND ${start ? Prisma.sql`${name} >= ${start}` : Prisma.sql`${name} IS NOT NULL`}
    ${end ? Prisma.sql`AND ${name} < ${end}` : Prisma.empty}`;
};

// "2026-11", as the calendar of the organisation shows it
const monthOf = (column: DateColumn, timezone: string) =>
  Prisma.sql`DATE_FORMAT(CONVERT_TZ(${Prisma.raw(`d.${column}`)}, 'UTC', ${timezone}), '%Y-%m')`;

type LodgementRow = { month: string; portId: bigint; portName: string; onTime: bigint; late: bigint };

const findLodgements = async (params: ReportParams) => {
  // Late has to mean the same as in lib/datetime/deadline-mark.ts
  return prisma.$queryRaw<LodgementRow[]>`
    SELECT totals.month, totals.port_id AS portId, ports.name AS portName,
      CAST(totals.lodged - totals.late AS SIGNED) AS onTime, CAST(totals.late AS SIGNED) AS late
    FROM (
      SELECT ${monthOf("lodged_at", params.timezone)} AS month, d.port_id,
        COUNT(*) AS lodged, SUM(d.lodged_at > d.deadline_at) AS late
      FROM declarations d
      WHERE ${inRange("lodged_at", params)}
      GROUP BY month, d.port_id
    ) AS totals
    JOIN ports ON ports.id = totals.port_id
    ORDER BY totals.month DESC, ports.name, ports.id`;
};

type ValueRow = {
  month: string;
  originCountry: string | null;
  baseCurrency: string | null;
  declarations: bigint;
  baseValue: string;
  grossWeightKg: string;
};

// By currency too, because an organisation can change its base currency
const findValues = async (params: ReportParams) => {
  return prisma.$queryRaw<ValueRow[]>`
    SELECT ${monthOf("lodged_at", params.timezone)} AS month,
      d.origin_country AS originCountry, d.base_currency AS baseCurrency,
      COUNT(*) AS declarations,
      CAST(COALESCE(SUM(d.base_value), 0) AS CHAR) AS baseValue,
      CAST(COALESCE(SUM(d.gross_weight_kg), 0) AS CHAR) AS grossWeightKg
    FROM declarations d
    WHERE ${inRange("lodged_at", params)}
    GROUP BY month, d.origin_country, d.base_currency
    ORDER BY month DESC, SUM(d.base_value) DESC, d.origin_country`;
};

type ClearanceRow = { isTotal: bigint; month: string | null; cleared: bigint; averageHours: string | null };

// The total is the average over all declarations, not over the months
const findClearance = async (params: ReportParams) => {
  return prisma.$queryRaw<ClearanceRow[]>`
    SELECT GROUPING(times.month) AS isTotal, times.month, COUNT(*) AS cleared,
      CAST(ROUND(AVG(times.seconds) / 3600, 1) AS CHAR) AS averageHours
    FROM (
      SELECT ${monthOf("cleared_at", params.timezone)} AS month,
        TIMESTAMPDIFF(SECOND, d.created_at, d.cleared_at) AS seconds
      FROM declarations d
      WHERE ${inRange("cleared_at", params)}
    ) AS times
    GROUP BY times.month WITH ROLLUP
    ORDER BY isTotal DESC, times.month DESC`;
};

type HoldRow = { chapter: string; holds: bigint };

// A declaration counts once for each chapter that its goods lines have
const findHolds = async (params: ReportParams) => {
  return prisma.$queryRaw<HoldRow[]>`
    SELECT LEFT(l.hs_code, 2) AS chapter, COUNT(DISTINCT l.declaration_id) AS holds
    FROM declarations d
    JOIN goods_lines l ON l.organisation_id = d.organisation_id AND l.declaration_id = d.id
    WHERE ${inRange("held_at", params)} AND l.hs_code IS NOT NULL
    GROUP BY chapter
    ORDER BY holds DESC, chapter`;
};

const countHolds = async (params: ReportParams) => {
  const [{ holds }] = await prisma.$queryRaw<{ holds: bigint }[]>`
    SELECT COUNT(*) AS holds FROM declarations d WHERE ${inRange("held_at", params)}`;
  return Number(holds);
};

const ReportRepository = { findLodgements, findValues, findClearance, findHolds, countHolds };

export default ReportRepository;
export type { ReportParams };
