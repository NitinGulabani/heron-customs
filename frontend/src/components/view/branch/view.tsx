"use client";

import { useRedirect } from "@/hooks";

import { AccountInformation } from "./account";
import { AddressInformation } from "./address";
import { GeneralInformation } from "./general";
import { BranchOverview } from "./overview";
import { UploadInformation } from "./upload";
import { BranchDetailProps } from "./type";

const BranchDetail = ({ data }: BranchDetailProps) => {
  const { redirect } = useRedirect();

  const { id, address, account, signatureUpload, company } = data;

  return (
    <div className="w-full space-y-4">
      <BranchOverview
        name={data.name}
        companyName={company?.name}
        logo={company?.logoUpload?.url}
        lastUpdated={data.updatedAt}
        isActive={data.isActive}
        isMain={data.isMain}
        isCurrent={data.isCurrent}
        onEdit={() => redirect("branch.edit", { id: String(id) })}
      />

      <GeneralInformation
        name={data.name}
        email={data.email}
        phone={data.phone}
        currency={data.currency}
        dateFormat={data.dateFormat}
        createdAt={data.createdAt}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AddressInformation address={address} />
        <AccountInformation account={account} />
      </div>

      <UploadInformation
        qrUrl={account?.qrUpload?.url}
        qrName={account?.qrUpload?.originalName}
        signatureUrl={signatureUpload?.url}
        signatureName={signatureUpload?.originalName}
      />
    </div>
  );
};

export default BranchDetail;
