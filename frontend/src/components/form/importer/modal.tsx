import { Modal } from "@/ui/modal";

import { ImporterFormModalProps } from "./type";
import ImporterForm from "./form";

const ImporterFormModal = ({ open, close, data }: ImporterFormModalProps) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={data ? "Edit Importer" : "Add Importer"} close={close} size="lg">
        <ImporterForm data={data} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default ImporterFormModal;
