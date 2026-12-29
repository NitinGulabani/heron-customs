import { Modal } from "@/ui/modal";

import StaffDetail from "./view";
import { StaffDetailModalProps } from "./type";

const StaffDetailModal = ({ open, close, data }: StaffDetailModalProps) => {
  if (!data) return null;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Detail title="Staff Details" close={close} size="2xl">
        <StaffDetail data={data} />
      </Modal.Detail>
    </Modal>
  );
};

export default StaffDetailModal;
