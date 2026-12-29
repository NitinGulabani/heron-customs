import { BaseType } from "../shared";

type InquiryType = BaseType & {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type { InquiryType };
