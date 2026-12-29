import { InquiryType } from "@/types/inquiry";

type InquiryDetailProps = {
  data: InquiryType;
};

type InquiryDetailModalProps = {
  open: boolean;
  close: () => void;
  data?: InquiryType | null;
};

export type { InquiryDetailProps, InquiryDetailModalProps };
