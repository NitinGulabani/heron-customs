import { Modal } from "@/ui/modal";

import RoleDetail from "./view";
import { RoleDetailModalProps } from "./type";

const RoleDetailModal = ({ open, close, data }: RoleDetailModalProps) => {
  if (!data) return null;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Detail title="Role Details" close={close} size="2xl">
        <RoleDetail data={data} />
      </Modal.Detail>
    </Modal>
  );
};

export default RoleDetailModal;
