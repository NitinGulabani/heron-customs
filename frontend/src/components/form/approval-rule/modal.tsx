import { Modal } from "@/ui/modal";

import { ApprovalRuleFormModalProps } from "./type";
import ApprovalRuleForm from "./form";

const ApprovalRuleFormModal = ({ open, close, data }: ApprovalRuleFormModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={data ? "Edit Approval Rule" : "Add Approval Rule"} close={close} size="4xl">
        <ApprovalRuleForm data={data} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default ApprovalRuleFormModal;
