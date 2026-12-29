import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { RoleFormModalProps } from "./type";
import RoleForm from "./form";

const RoleFormModal = ({ open, close, data }: RoleFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add Role" : "Edit Role"} close={close}>
        <RoleForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default RoleFormModal;
