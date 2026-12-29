type BranchOverviewProps = {
  name: string;
  companyName?: string | null;
  logo?: string | null;
  lastUpdated?: Date | string;
  isActive: boolean;
  isMain: boolean;
  isCurrent: boolean;

  onEdit: () => void;
};

export type { BranchOverviewProps };
