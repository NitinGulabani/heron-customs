type ImporterType = {
  id: number;
  name: string;
  country: string;
  taxNumber?: string; // only for Admins
  createdAt: Date | string;
  updatedAt: Date | string;
};

export type { ImporterType };
