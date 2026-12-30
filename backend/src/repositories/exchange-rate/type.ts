type ExchangeRateType = {
  id: number;
  organisationId: number;
  currency: string;
  month: string;
  rate: string; // exact decimal
};

export type { ExchangeRateType };
