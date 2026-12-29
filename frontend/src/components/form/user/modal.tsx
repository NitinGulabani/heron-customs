import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { UserFormModalProps } from "./type";
import UserForm from "./form";

const UserFormModal = ({ open, close, data }: UserFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form
        title={!data ? "Add User" : "Edit User"}
        close={close}
        size="lg"
      >
        <UserForm
          data={data}
          action={!data ? CREATE : UPDATE}
          close={close}
        />
      </Modal.Form>
    </Modal>
  );
};

export default UserFormModal;
