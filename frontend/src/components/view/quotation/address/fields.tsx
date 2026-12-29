import { formatCountry, formatState } from "@/lib/formatter/address";
import { Detail } from "@/ui";
import { AddressType } from "@/ui/type";

const AddressFields = ({ address }: { address?: AddressType | null }) => {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
  );
};

export default AddressFields;
