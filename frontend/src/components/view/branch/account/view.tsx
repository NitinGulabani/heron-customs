import { Detail, Section } from "@/ui";

import { AccountInformationProps } from "./type";

const AccountInformation = ({ account }: AccountInformationProps) => {
  return (
    <Section title="Account Information">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Detail label="Bank Name" value={account?.bankName} />
        <Detail label="Account Number" value={account?.accountNumber} />
        <Detail label="IFSC Code" value={account?.ifscCode} />
        <Detail label="UPI ID" value={account?.upiId} />
        <Detail label="UPI Number" value={account?.upiNumber} />
      </div>
    </Section>
  );
};

export default AccountInformation;
