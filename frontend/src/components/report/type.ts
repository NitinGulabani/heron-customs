/** Days such as "2026-11-01". Both are included. */
type ReportQuery = { from?: string; to?: string };

type ReportProps = { query: ReportQuery };

export type { ReportProps, ReportQuery };
