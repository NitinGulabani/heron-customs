import { Modal } from "@/ui/modal";

import DeclarationUploadForm from "./form";

const DeclarationUploadModal = ({ open, close }: { open: boolean; close: () => void }) => {
  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title="Upload Invoice" close={close} size="lg">
        <DeclarationUploadForm close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default DeclarationUploadModal;
