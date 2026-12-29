import { Modal } from "@/ui/modal";

import { InventoryFormModalProps } from "./type";

import InventoryForm from "./form";

const InventoryFormModal = ({ open, close }: InventoryFormModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title="Add Inventory" close={close} size="2xl">
        <InventoryForm close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default InventoryFormModal;
