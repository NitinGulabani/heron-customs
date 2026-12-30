import { toDayRange } from "@/lib/datetime";
import { requireUser } from "@/lib/helper/user.helper";
import { OrganisationRepository } from "@/repositories/organisation";
import { ReportParams, ReportRepository } from "@/repositories/report";
import { ReportRangeDto } from "@/schemas/report";
import { BaseType } from "@/types/api/service";

const reportRepo = ReportRepository;

type ReportQuery = BaseType & { query: ReportRangeDto };

// Days and months are those of the organisation, like the deadlines
const toParams = async ({ query, user }: ReportQuery): Promise<ReportParams> => {
  const { organisationId } = requireUser(user);
  const { timezone } = await OrganisationRepository.findSettings(organisationId);

  return { organisationId, timezone, ...toDayRange({ from: query.from, to: query.to, timezone }) };
};

// MySQL answers NULL for a timezone that it does not know. Without this check
// all months would silently become one.
const checkMonths = <Row extends { month: string | null }>(rows: Row[], timezone: string) => {
  if (rows.some(({ month }) => month === null)) {
    throw new Error(`MySQL does not know the timezone ${timezone}. Load its timezone tables.`);
  }
  return rows;
};

const lodgements = async (params: ReportQuery) => {
  const report = await toParams(params);
  const rows = checkMonths(await reportRepo.findLodgements(report), report.timezone);

  return rows.map(({ month, portId, portName, onTime, late }) => ({
    month,
    port: { id: Number(portId), name: portName },
    onTime: Number(onTime),
    late: Number(late),
  }));
};

const values = async (params: ReportQuery) => {
  const report = await toParams(params);
  const rows = checkMonths(await reportRepo.findValues(report), report.timezone);

  return rows.map(({ declarations, ...row }) => ({ ...row, declarations: Number(declarations) }));
};

const clearance = async (params: ReportQuery) => {
  const report = await toParams(params);
  const rows = await reportRepo.findClearance(report);
  const total = rows.find(({ isTotal }) => Number(isTotal) === 1);
  const months = checkMonths(
    rows.filter(({ isTotal }) => Number(isTotal) === 0),
    report.timezone,
  );

  return {
    cleared: Number(total?.cleared ?? 0),
    averageHours: total?.averageHours ?? null,
    months: months.map(({ month, cleared, averageHours }) => ({
      month,
      cleared: Number(cleared),
      averageHours,
    })),
  };
};

const holds = async (params: ReportQuery) => {
  const report = await toParams(params);
  const [total, rows] = await Promise.all([
    reportRepo.countHolds(report),
    reportRepo.findHolds(report),
  ]);

  return { total, chapters: rows.map((row) => ({ chapter: row.chapter, holds: Number(row.holds) })) };
};

const ReportService = { lodgements, values, clearance, holds };

export default ReportService;
