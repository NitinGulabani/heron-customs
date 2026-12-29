import { Country, State } from "country-state-city";

import { AddressType } from "@/ui/type";

const formatCountry = (countryCode?: string | null) => {
  if (!countryCode) {
    return "";
  }

  return Country.getCountryByCode(countryCode)?.name ?? countryCode;
};

const formatState = (
  stateCode?: string | null,
  countryCode?: string | null,
) => {
  if (!stateCode || !countryCode) {
    return stateCode ?? "";
  }

  return (
    State.getStateByCodeAndCountry(stateCode, countryCode)?.name ?? stateCode
  );
};

const formatAddress = (address?: AddressType | null) => {
  if (!address) {
    return null;
  }

  return {
    addressLine1: address.addressLine1 ?? "",
    addressLine2: address.addressLine2 ?? "",
    city: address.city ?? "",
    state: address.state ?? "",
    countryCode: address.countryCode ?? "",
    postalCode: address.postalCode ?? "",
  };
};

const isSameAddress = (
  left?: AddressType | null,
  right?: AddressType | null,
) => {
  const a = formatAddress(left);
  const b = formatAddress(right);

  if (!a || !b) {
    return false;
  }

  return (
    a.addressLine1 === b.addressLine1 &&
    a.addressLine2 === b.addressLine2 &&
    a.city === b.city &&
    a.state === b.state &&
    a.countryCode === b.countryCode &&
    a.postalCode === b.postalCode
  );
};

const toCustomerDocumentAddresses = (customer?: {
  billingAddress?: AddressType | null;
  shippingAddress?: AddressType | null;
} | null) => {
  const billingAddress = formatAddress(customer?.billingAddress);
  const shippingAddress = formatAddress(customer?.shippingAddress);
  const sameAsBilling =
    Boolean(billingAddress) &&
    (!shippingAddress || isSameAddress(billingAddress, shippingAddress));

  return {
    billingAddress,
    shippingAddress: sameAsBilling ? billingAddress : shippingAddress,
    isShippingAddress: sameAsBilling,
  };
};

export {
  formatAddress,
  formatCountry,
  formatState,
  isSameAddress,
  toCustomerDocumentAddresses,
};
