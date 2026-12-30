import { UpdateSettingDto } from "@/schemas/setting";
import { Organisation } from "@/models";

const settingSelectQuery = {
  name: true,
  timezone: true,
  baseCurrency: true,
  lodgementLeadDays: true,
} as const;

const findSettings = async (id: number) => {
  return Organisation.findUniqueOrThrow({ where: { id }, select: settingSelectQuery });
};

const updateSettings = async (id: number, data: UpdateSettingDto) => {
  return Organisation.update({ where: { id }, data, select: settingSelectQuery });
};

const OrganisationRepository = { findSettings, updateSettings };

export default OrganisationRepository;
