import { DEFAULT_ADDRESS } from "@/constants";

const defaultBranch = {
  name: "",
  email: null,
  phone: null,
  companyId: 0,

  address: DEFAULT_ADDRESS,

  account: null,

  dateFormat: "DD-MM-YYYY",
  currency: "INR",

  signatureUpload: null,

  isCurrent: false,
  isMain: false,
  isActive: true,
};

export { defaultBranch };
