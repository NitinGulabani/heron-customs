import { pipeline } from "node:stream/promises";
import { CreateContext, DetailContext, ListContext } from "@/types/api/controller";
import { response } from "@/lib/response";
import exportMessages from "@/messages/export";
import { DeclarationFiltersDto } from "@/schemas/declaration";
import { ExportService } from "@/services/export";

const create = async ({ data, user }: CreateContext<DeclarationFiltersDto>) => {
  const result = await ExportService.create({ data, user });

  return response({ data: result, message: exportMessages.create, status: 201 });
};

const list = async ({ user }: ListContext) => {
  const result = await ExportService.list({ user });

  return response({ data: result, message: exportMessages.list });
};

// Sends the file itself while it is read, because it can be very large
const file = async ({ params, user, res }: DetailContext) => {
  const { stream, size, fileName } = await ExportService.file({ id: params.id, user });

  res.set({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${fileName}"`,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
    ...(size === undefined ? {} : { "Content-Length": String(size) }),
  });
  await pipeline(stream, res);
};

const ExportController = { create, list, file };

export default ExportController;
