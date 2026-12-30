import { ListContext } from "@/types/api/controller";
import { response } from "@/lib/response";
import reportMessages from "@/messages/report";
import { ReportRangeDto } from "@/schemas/report";
import { ReportService } from "@/services/report";

const lodgements = async ({ query, user }: ListContext<ReportRangeDto>) => {
  const result = await ReportService.lodgements({ query, user });

  return response({ data: result, message: reportMessages.lodgements });
};

const values = async ({ query, user }: ListContext<ReportRangeDto>) => {
  const result = await ReportService.values({ query, user });

  return response({ data: result, message: reportMessages.values });
};

const clearance = async ({ query, user }: ListContext<ReportRangeDto>) => {
  const result = await ReportService.clearance({ query, user });

  return response({ data: result, message: reportMessages.clearance });
};

const holds = async ({ query, user }: ListContext<ReportRangeDto>) => {
  const result = await ReportService.holds({ query, user });

  return response({ data: result, message: reportMessages.holds });
};

const ReportController = { lodgements, values, clearance, holds };

export default ReportController;
