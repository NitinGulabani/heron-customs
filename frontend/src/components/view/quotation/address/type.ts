import { AddressType } from "@/ui/type";

type AddressInformationProps = {
  billingAddress?: AddressType | null;
  shippingAddress?: AddressType | null;
  isShippingAddress: boolean;
};

export type { AddressInformationProps };
