import { AccountInformationLoader } from "./account";
import { AddressInformationLoader } from "./address";
import { GeneralInformationLoader } from "./general";
import { BranchOverviewLoader } from "./overview";
import { UploadInformationLoader } from "./upload";

const BranchDetailLoader = () => {
  return (
    <div className="w-full space-y-4">
      <BranchOverviewLoader />

      <GeneralInformationLoader />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <AddressInformationLoader />
        <AccountInformationLoader />
      </div>

      <UploadInformationLoader />
    </div>
  );
};

export default BranchDetailLoader;
