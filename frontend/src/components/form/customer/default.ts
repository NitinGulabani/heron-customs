import { DEFAULT_ADDRESS, DEFAULT_PHONE } from "@/constants";

const defaultCustomer = {
  name: "",
  companyName: null,
  email: null,
  phone: DEFAULT_PHONE,
  businessLabel: null,
  businessNumber: null,
  notes: null,
  billingAddress: DEFAULT_ADDRESS,
  shippingAddress: DEFAULT_ADDRESS,
  isActive: false,
};

export { defaultCustomer };
