type CountryType = {
  code: string;
};
type StateType = {
  name: string;
  code: string;
};
type AddressType = {
  addressLine1: string;
  addressLine2?: string | null;
  postalCode?: string | null;
  city?: string | null;
  state?: string | null;
  countryCode: string;
};
type AddressInputProps = {
  control: any;
  name: string;
  value?: AddressType;
  required?: boolean;
  label?: string;
};

export type { AddressInputProps, AddressType, CountryType };
