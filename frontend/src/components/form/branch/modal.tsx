import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { BranchFormModalProps } from "./type";
import BranchForm from "./form";

const BranchFormModal = ({ open, close, data }: BranchFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add Branch" : "Edit Branch"} close={close}>
        <BranchForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default BranchFormModal;
