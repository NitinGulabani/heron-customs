import { Detail, Section } from "@/ui";

import { formatCountry, formatState } from "@/lib/formatter/address";

import { AddressInformationProps } from "./type";

const AddressInformation = ({ address }: AddressInformationProps) => {
  return (
    <Section title="Branch Address">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Detail label="Address Line 1" value={address?.addressLine1} />
        <Detail label="Address Line 2" value={address?.addressLine2} />
        <Detail label="City" value={address?.city} />
        <Detail
          label="State"
          value={formatState(address?.state, address?.countryCode)}
        />
        <Detail label="Postal Code" value={address?.postalCode} />
        <Detail label="Country" value={formatCountry(address?.countryCode)} />
      </div>
    </Section>
  );
};

export default AddressInformation;
