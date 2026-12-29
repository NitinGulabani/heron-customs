import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { JobRoleFormModalProps } from "./type";

import JobRoleForm from "./form";

const JobRoleFormModal = ({ open, close, data }: JobRoleFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form
        title={!data ? "Add Job Role" : "Edit Job Role"}
        close={close}
      >
        <JobRoleForm
          data={data}
          action={!data ? CREATE : UPDATE}
          close={close}
        />
      </Modal.Form>
    </Modal>
  );
};

export default JobRoleFormModal;
