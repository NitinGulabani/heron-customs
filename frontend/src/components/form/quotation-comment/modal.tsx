import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import QuotationCommentForm from "./form";
import { QuotationCommentFormModalProps } from "./type";

const QuotationCommentFormModal = ({ open, close, quotationId }: QuotationCommentFormModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title="Add Comment" close={close}>
        <QuotationCommentForm action={FormAction.CREATE} quotationId={quotationId} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default QuotationCommentFormModal;
