import {
  ListContext,
  DetailContext,
  UpdateContext,
  RemoveContext,
} from "@/types/api/controller";

import { response } from "@/lib/response";
import userMessages from "@/messages/user";
import { UserService } from "@/services/user";

import { CreateUserContext } from "./type";

const userService = UserService;

const create = async ({ data, user }: CreateUserContext) => {
  const { success } = userMessages.create;

  const result = await userService.create({
    data,
    user,
  });

  return response({
    data: result,
    message: success,
    status: 201,
  });
};

const list = async ({ query, user }: ListContext) => {
  const { success } = userMessages.list;

  const result = await userService.list({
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

const search = async ({ query, user }: ListContext) => {
  const { success } = userMessages.search;

  const result = await userService.search({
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

const detail = async ({ params, query, user }: DetailContext) => {
  const { success } = userMessages.detail;

  const result = await userService.detail({
    id: Number(params.id),
    query,
    user,
  });

  return response({
    data: result,
    message: success,
  });
};

const update = async ({ params, data, query, user, auth }: UpdateContext) => {
  const { success } = userMessages.update;

  const result = await userService.update({
    id: Number(params.id),
    data,
    query,
    user,
    auth,
  });

  return response({
    data: result,
    message: success,
  });
};

const status = async ({ params, data, query, user }: UpdateContext) => {
  const { success } = userMessages.status;

  const result = await userService.updateStatus({
    id: Number(params.id),
    status: Boolean((data as { isActive: boolean }).isActive),
    query,
    user,
  });

  return response({
    data: result,
    message: success,
  });
};

const remove = async ({ params, query, user }: RemoveContext) => {
  const { success } = userMessages.remove;

  const result = await userService.remove({
    id: Number(params.id),
    query,
    user,
  });

  return response({
    data: result,
    message: success,
  });
};

const UserController = {
  create,
  list,
  search,
  detail,
  update,
  status,
  remove,
};

export default UserController;
