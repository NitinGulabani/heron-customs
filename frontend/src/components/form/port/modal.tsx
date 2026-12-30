import { Modal } from "@/ui/modal";

import { PortFormModalProps } from "./type";
import PortForm from "./form";

const PortFormModal = ({ open, close, data }: PortFormModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={data ? "Edit Port" : "Add Port"} close={close} size="lg">
        <PortForm data={data} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default PortFormModal;
