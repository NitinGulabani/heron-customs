import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { CustomerFormModalProps } from "./type";
import UnitForm from "./form";

const CustomerFormModal = ({ open, close, data }: CustomerFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add  Customer" : "Edit Customer"} close={close} size="2xl">
        <UnitForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default CustomerFormModal;
