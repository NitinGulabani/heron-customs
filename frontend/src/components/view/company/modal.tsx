import { Modal } from "@/ui/modal";

import CompanyDetail from "./view";
import { CompanyDetailModalProps } from "./type";

const CompanyDetailModal = ({ open, close, data }: CompanyDetailModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Detail title={"Company Information"} close={close} size="2xl">
        <CompanyDetail data={data} />
      </Modal.Detail>
    </Modal>
  );
};

export default CompanyDetailModal;
