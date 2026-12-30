type ImporterType = {
  id: number;
  name: string;
  country: string;
  /** Only sent to Admins. */
  taxNumber?: string;
};

type PortType = {
  id: number;
  name: string;
  timezone: string;
  cutOffTime: string;
  isActive: boolean;
};

type ExchangeRateType = {
  id: number;
  currency: string;
  month: string;
  /** Exact decimal, so it stays text. */
  rate: string;
};

type SettingType = {
  name: string;
  timezone: string;
  baseCurrency: string;
  lodgementLeadDays: number;
};

export type { ImporterType, PortType, ExchangeRateType, SettingType };
