import { Modal } from "@/ui/modal";

import InquiryDetail from "./view";
import { InquiryDetailModalProps } from "./type";

const InquiryDetailModal = ({ open, close, data }: InquiryDetailModalProps) => {
  if (!data) return null;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Detail title="Inquiry Details" close={close} size="2xl">
        <InquiryDetail data={data} />
      </Modal.Detail>
    </Modal>
  );
};

export default InquiryDetailModal;
