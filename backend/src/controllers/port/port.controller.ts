import { ListContext, CreateContext, DetailContext, UpdateContext } from "@/types/api/controller";
import { RequestContext } from "@/types/system";
import { response } from "@/lib/response";
import portMessages from "@/messages/port";
import { CreatePortDto, UpdatePortDto } from "@/schemas/port";
import { PortService } from "@/services/port";

const create = async ({ data, user }: CreateContext<CreatePortDto>) => {
  const result = await PortService.create({ data, user });

  return response({ data: result, message: portMessages.create, status: 201 });
};

const list = async ({ query, user }: ListContext) => {
  const { data, total, page, limit } = await PortService.list({ query, user });

  return response({ data, total, page, limit, message: portMessages.list });
};

const options = async ({ user }: RequestContext) => {
  const result = await PortService.options({ user });

  return response({ data: result, message: portMessages.list });
};

const detail = async ({ params, user }: DetailContext) => {
  const result = await PortService.detail({ id: params.id, user });

  return response({ data: result, message: portMessages.detail });
};

const update = async ({ params, data, user }: UpdateContext<UpdatePortDto>) => {
  const result = await PortService.update({ id: params.id, data, user });

  return response({ data: result, message: portMessages.update });
};

const PortController = { create, list, options, detail, update };

export default PortController;
