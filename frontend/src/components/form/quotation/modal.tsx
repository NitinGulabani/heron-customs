import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";
import { QuotationFormModalProps } from "./type";

import QuotationForm from "./form";

const QuotationFormModal = ({ open, close, data }: QuotationFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add Quotation" : "Edit Quotation"} close={close}>
        <QuotationForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default QuotationFormModal;
