import { ListContext } from "@/types/api/controller";
import { response } from "@/lib/response";
import auditMessages from "@/messages/audit";
import { ListAuditDto } from "@/schemas/audit";
import { AuditHistoryService } from "@/services/audit";

const list = async ({ query, user }: ListContext<ListAuditDto>) => {
  const result = await AuditHistoryService.list({ query, user });

  return response({ data: result, message: auditMessages.list });
};

const filters = async ({ user }: ListContext) => {
  const result = await AuditHistoryService.filters({ user });

  return response({ data: result, message: auditMessages.filters });
};

const AuditController = { list, filters };

export default AuditController;
