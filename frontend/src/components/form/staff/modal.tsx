import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { StaffFormModalProps } from "./type";
import StaffForm from "./form";

const StaffFormModal = ({ open, close, data }: StaffFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form
        title={!data ? "Add Staff" : "Edit Staff"}
        close={close}
        size="lg"
      >
        <StaffForm
          data={data}
          action={!data ? CREATE : UPDATE}
          close={close}
        />
      </Modal.Form>
    </Modal>
  );
};

export default StaffFormModal;
