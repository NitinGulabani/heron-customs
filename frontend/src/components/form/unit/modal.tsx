import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { UnitFormModalProps } from "./type";
import UnitForm from "./form";

const UnitFormModal = ({ open, close, data }: UnitFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add Unit" : "Edit Unit"} close={close}>
        <UnitForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default UnitFormModal;
