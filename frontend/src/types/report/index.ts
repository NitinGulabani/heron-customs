/** Months look like "2026-11". Decimals are text, so that they stay exact. */
type LodgementReportType = {
  month: string;
  port: { id: number; name: string };
  onTime: number;
  late: number;
};

type ValueReportType = {
  month: string;
  originCountry: string | null;
  baseCurrency: string | null;
  declarations: number;
  baseValue: string;
  grossWeightKg: string;
};

type ClearanceMonthType = { month: string; cleared: number; averageHours: string };

type ClearanceReportType = {
  cleared: number;
  averageHours: string | null;
  months: ClearanceMonthType[];
};

type HoldChapterType = { chapter: string; holds: number };

type HoldReportType = { total: number; chapters: HoldChapterType[] };

type ReportRange = { from: Date | null; to: Date | null };

export type {
  ClearanceMonthType,
  ClearanceReportType,
  HoldChapterType,
  HoldReportType,
  LodgementReportType,
  ReportRange,
  ValueReportType,
};
