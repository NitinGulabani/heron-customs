import { requireUser } from "@/lib/helper/user.helper";
import { Conflict, NotFound, Validation } from "@/exceptions";
import exchangeRateMessages from "@/messages/exchange-rate";
import { isUniqueError, lockRow, transaction } from "@/providers/database";
import { ExchangeRateRepository } from "@/repositories/exchange-rate";
import { OrganisationRepository } from "@/repositories/organisation";
import { CreateExchangeRateDto, UpdateExchangeRateDto } from "@/schemas/exchange-rate";
import { BaseType, ListType } from "@/types/api/service";

const rateRepo = ExchangeRateRepository;

const create = async ({ data, user }: BaseType & { data: CreateExchangeRateDto }) => {
  const { organisationId } = requireUser(user);

  try {
    return await transaction(async () => {
      // Stops the base currency changing while a rate against it is added
      await lockRow({
        table: "organisations",
        id: organisationId,
        organisationId,
        mode: "share",
      });
      const { baseCurrency } = await OrganisationRepository.findSettings(organisationId);

      if (data.currency === baseCurrency) {
        throw new Validation({ currency: exchangeRateMessages.baseCurrency });
      }

      return rateRepo.create({
        data: {
          organisationId,
          currency: data.currency,
          month: data.month,
          rate: data.rate,
        },
      });
    });
  } catch (error) {
    if (isUniqueError(error)) {
      throw new Conflict(exchangeRateMessages.exists, {
        month: exchangeRateMessages.exists,
      });
    }

    throw error;
  }
};

const list = async ({ query = {}, user }: ListType) => {
  const { organisationId } = requireUser(user);

  return rateRepo.find({ condition: { organisationId }, query });
};

const ensureExists = async (id: number, organisationId: number) => {
  if (!(await rateRepo.findById({ id, condition: { organisationId } }))) {
    throw new NotFound(exchangeRateMessages.notFound);
  }
};

const update = async ({
  id,
  data,
  user,
}: BaseType & { id: number; data: UpdateExchangeRateDto }) => {
  const { organisationId } = requireUser(user);
  await ensureExists(id, organisationId);

  return rateRepo.update({ id, condition: { organisationId }, data: { rate: data.rate } });
};

const remove = async ({ id, user }: BaseType & { id: number }) => {
  const { organisationId } = requireUser(user);
  await ensureExists(id, organisationId);
  await rateRepo.remove({ id, condition: { organisationId } });

  return { id };
};

const ExchangeRateService = { create, list, update, remove };

export default ExchangeRateService;
