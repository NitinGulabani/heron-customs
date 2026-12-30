import { z } from "zod";
import { DAY_RANGE_ERROR, dayRangeFields, isDayRange } from "@/schemas/shared";

const rangeSchema = z.object(dayRangeFields).strict().refine(isDayRange, DAY_RANGE_ERROR);

type ReportRangeDto = z.infer<typeof rangeSchema>;

export { rangeSchema };
export type { ReportRangeDto };
