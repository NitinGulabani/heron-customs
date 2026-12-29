import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { ExpenseFormModalProps } from "./type";
import ExpenseForm from "./form";

const ExpenseFormModal = ({ open, close, data }: ExpenseFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal open={open} onClose={close}>
      <Modal.Form
        title={!data ? "Add Expense" : "Edit Expense"}
        close={close}
        size="lg"
      >
        <ExpenseForm
          data={data}
          action={!data ? CREATE : UPDATE}
          close={close}
        />
      </Modal.Form>
    </Modal>
  );
};

export default ExpenseFormModal;
