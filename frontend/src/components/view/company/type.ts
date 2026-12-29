import { CompanyType } from "@/types/company";

type CompanyDetailProps = {
  data: CompanyType;
};

type CompanyDetailModalProps = {
  open: boolean;
  data: CompanyType;
  close: () => void;
};
export type { CompanyDetailProps, CompanyDetailModalProps };
