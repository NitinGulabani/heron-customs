import { StaffType } from "@/types/staff";

type StaffDetailProps = {
  data: StaffType;
};

type StaffDetailModalProps = {
  open: boolean;
  close: () => void;
  data?: StaffType | null;
};

export type { StaffDetailProps, StaffDetailModalProps };
