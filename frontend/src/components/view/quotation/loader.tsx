import { AddressInformationLoader } from "./address";
import { AttachmentInformationLoader } from "./attachment";
import { CustomerInformationLoader } from "./customer";
import { GeneralInformationLoader } from "./general";
import { ItemInformationLoader } from "./item";
import { CommentInformationLoader } from "./comment";
import { NotesInformationLoader } from "./note";
import { QuotationOverviewLoader } from "./overview";
import { TermsInformationLoader } from "./term";

const QuotationDetailLoader = () => {
  return (
    <div className="w-full space-y-4">
      <QuotationOverviewLoader />

      <GeneralInformationLoader />
      <CustomerInformationLoader />

      <AttachmentInformationLoader />
      <ItemInformationLoader />
      <AddressInformationLoader />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <TermsInformationLoader />
        <NotesInformationLoader />
      </div>

      <CommentInformationLoader />
    </div>
  );
};

export default QuotationDetailLoader;
