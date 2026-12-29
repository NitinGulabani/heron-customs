import { Detail, Section } from "@/ui";

import AddressFields from "./fields";
import { AddressInformationProps } from "./type";

const AddressInformation = ({
  billingAddress,
  shippingAddress,
  isShippingAddress,
}: AddressInformationProps) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Section title="Billing Address">
        <AddressFields address={billingAddress} />
      </Section>

      <Section title="Shipping Address">
        <div className="flex flex-col gap-5">
          {/* <Detail label="Same as Billing" value={isShippingAddress ? "Yes" : "No"} /> */}
          <AddressFields address={shippingAddress} />
        </div>
      </Section>
    </div>
  );
};

export default AddressInformation;
