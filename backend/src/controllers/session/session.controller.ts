import { ListContext, RemoveContext } from "@/types/api/controller";
import { response } from "@/lib/response";
import sessionMessages from "@/messages/session";
import { SessionService } from "@/services/session";

const sessionService = SessionService;

const list = async ({ query, user }: ListContext) => {
  const { success } = sessionMessages.list;

  const result = await sessionService.list({
    query,
    user,
  });

  return response({
    total: result.total,
    page: result.page,
    limit: result.limit,
    data: result.data,
    message: success,
  });
};

const remove = async ({ params, user }: RemoveContext) => {
  const { success } = sessionMessages.remove;

  const result = await sessionService.remove({
    tokenHash: String(params.tokenHash),
    user,
  });

  return response({
    data: result,
    message: success,
  });
};

const SessionController = {
  list,
  remove,
};

export default SessionController;
