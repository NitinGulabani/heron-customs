import { Modal } from "@/ui/modal";

import { ExchangeRateFormModalProps } from "./type";
import ExchangeRateForm from "./form";

const ExchangeRateFormModal = ({ open, close, data }: ExchangeRateFormModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={data ? "Edit Exchange Rate" : "Add Exchange Rate"} close={close} size="lg">
        <ExchangeRateForm data={data} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default ExchangeRateFormModal;
