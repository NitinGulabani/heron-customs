import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { ModuleFormModalProps } from "./type";
import ModuleForm from "./form";

const ModuleFormModal = ({ open, close, data }: ModuleFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add Module" : "Edit Module"} close={close}>
        <ModuleForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default ModuleFormModal;
