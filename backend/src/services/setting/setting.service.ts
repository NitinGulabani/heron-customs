import { requireUser } from "@/lib/helper/user.helper";
import { Conflict } from "@/exceptions";
import settingMessages from "@/messages/setting";
import { lockRow, transaction } from "@/providers/database";
import { ExchangeRateRepository } from "@/repositories/exchange-rate";
import { OrganisationRepository } from "@/repositories/organisation";
import { UpdateSettingDto } from "@/schemas/setting";
import { DeadlineService } from "@/services/declaration";
import { publishLive } from "@/services/live";
import { BaseType } from "@/types/api/service";

const detail = async ({ user }: BaseType) => {
  return OrganisationRepository.findSettings(requireUser(user).organisationId);
};

const update = async ({ data, user }: BaseType & { data: UpdateSettingDto }) => {
  const actor = requireUser(user);
  const { organisationId } = actor;

  let hasNewDeadlines = false;

  const saved = await transaction(async () => {
    await lockRow({
      table: "organisations",
      id: organisationId,
      organisationId,
      mode: "update",
    });

    const current = await OrganisationRepository.findSettings(organisationId);

    // Saved rates are against the old base currency, so they would become wrong
    if (
      data.baseCurrency !== current.baseCurrency &&
      (await ExchangeRateRepository.count(organisationId)) > 0
    ) {
      throw new Conflict(settingMessages.ratesExist, {
        baseCurrency: settingMessages.ratesExist,
      });
    }

    const settings = await OrganisationRepository.updateSettings(organisationId, {
      timezone: data.timezone,
      baseCurrency: data.baseCurrency,
      lodgementLeadDays: data.lodgementLeadDays,
    });

    if (settings.lodgementLeadDays !== current.lodgementLeadDays) {
      await DeadlineService.recalculate(actor);
      hasNewDeadlines = true;
    }

    return settings;
  }, DeadlineService.TRANSACTION_OPTIONS);

  if (hasNewDeadlines) await publishLive({ type: "refresh", organisationId });

  return saved;
};

const SettingService = { detail, update };

export default SettingService;
