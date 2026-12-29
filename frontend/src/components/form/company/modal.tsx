import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { CompanyFormModalProps } from "./type";
import CompanyForm from "./form";

const CompanyFormModal = ({ open, close, data }: CompanyFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form title={!data ? "Add Company" : "Edit Company"} close={close} size="3xl">
        <CompanyForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default CompanyFormModal;
