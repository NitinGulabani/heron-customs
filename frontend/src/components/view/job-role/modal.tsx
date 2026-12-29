import { Modal } from "@/ui/modal";

import JobRoleDetail from "./view";
import { JobRoleDetailModalProps } from "./type";

const JobRoleDetailModal = ({ open, close, data }: JobRoleDetailModalProps) => {
  if (!data) return null;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Detail title="Designation Details" close={close} size="2xl">
        <JobRoleDetail data={data} />
      </Modal.Detail>
    </Modal>
  );
};

export default JobRoleDetailModal;
