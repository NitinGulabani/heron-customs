import { Detail, Section } from "@/ui";

import { Phone } from "@/components/toolkit";

import { CustomerInformationProps } from "./type";

const CustomerInformation = ({
  name,
  companyName,
  phone,
  email,
  businessNumber,
}: CustomerInformationProps) => {
  return (
    <Section title="Customer Information">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Detail label="Name" value={name} />
        <Detail label="Company" value={companyName} />
        <Detail label="Phone" value={<Phone value={phone} />} />
        <Detail label="Email" value={email} />
        <Detail label="Tax Number" value={businessNumber} />
      </div>
    </Section>
  );
};

export default CustomerInformation;
