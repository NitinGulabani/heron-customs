import { QueryType } from "@/enums/database";
import { count, create, find, findById, remove, update } from "@/providers/database";
import {
  CreateParams,
  FindByIdParams,
  FindParams,
  RemoveParams,
  UpdateParams,
} from "@/types/api/repository";
import { ExchangeRate } from "@/models";
import { PageResult } from "@/types/user";
import { ExchangeRateType } from "./type";

const createExchangeRate = async ({ data }: CreateParams) => {
  return create({ model: ExchangeRate, data }) as Promise<ExchangeRateType>;
};

const findExchangeRates = async ({ condition, query }: FindParams) => {
  return find({
    model: ExchangeRate,
    condition,
    query,
    sort: [{ month: "desc" }, { currency: "asc" }],
    type: QueryType.MULTIPLE,
  }) as Promise<PageResult<ExchangeRateType>>;
};

const findExchangeRateById = async ({ id, condition }: FindByIdParams) => {
  return findById<ExchangeRateType | null>({ model: ExchangeRate, id, condition });
};

const countExchangeRates = async (organisationId: number) => {
  return count({ model: ExchangeRate, condition: { organisationId } });
};

const updateExchangeRate = async ({ id, condition, data }: UpdateParams) => {
  return update({
    model: ExchangeRate,
    condition: { ...condition, id },
    data,
  }) as Promise<ExchangeRateType>;
};

const removeExchangeRate = async ({ id, condition }: RemoveParams) => {
  return remove({ model: ExchangeRate, condition: { ...condition, id } });
};

const ExchangeRateRepository = {
  create: createExchangeRate,
  find: findExchangeRates,
  findById: findExchangeRateById,
  count: countExchangeRates,
  update: updateExchangeRate,
  remove: removeExchangeRate,
};

export default ExchangeRateRepository;
