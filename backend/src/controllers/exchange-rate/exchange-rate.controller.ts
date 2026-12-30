import { ListContext, CreateContext, UpdateContext, RemoveContext } from "@/types/api/controller";
import { response } from "@/lib/response";
import exchangeRateMessages from "@/messages/exchange-rate";
import { CreateExchangeRateDto, UpdateExchangeRateDto } from "@/schemas/exchange-rate";
import { ExchangeRateService } from "@/services/exchange-rate";

const create = async ({ data, user }: CreateContext<CreateExchangeRateDto>) => {
  const result = await ExchangeRateService.create({ data, user });

  return response({ data: result, message: exchangeRateMessages.create, status: 201 });
};

const list = async ({ query, user }: ListContext) => {
  const { data, total, page, limit } = await ExchangeRateService.list({ query, user });

  return response({ data, total, page, limit, message: exchangeRateMessages.list });
};

const update = async ({ params, data, user }: UpdateContext<UpdateExchangeRateDto>) => {
  const result = await ExchangeRateService.update({ id: params.id, data, user });

  return response({ data: result, message: exchangeRateMessages.update });
};

const remove = async ({ params, user }: RemoveContext) => {
  const result = await ExchangeRateService.remove({ id: params.id, user });

  return response({ data: result, message: exchangeRateMessages.remove });
};

const ExchangeRateController = { create, list, update, remove };

export default ExchangeRateController;
