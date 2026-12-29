import { Modal } from "@/ui/modal";

import { FormAction } from "@/enums/module";

import { ItemFormModalProps } from "./type";
import ItemForm from "./form";

const ItemFormModal = ({ open, close, data, fullscreen = false }: ItemFormModalProps) => {
  const { CREATE, UPDATE } = FormAction;

  return (
    <Modal
      open={open}
      onClose={close}
      style={fullscreen ? { alignItems: "stretch", paddingTop: "0", paddingBottom: "0" } : undefined}
    >
      <Modal.Form
        title={!data ? "Add Item" : "Edit Item"}
        close={close}
        size={fullscreen ? "full" : "6xl"}
        className={fullscreen ? "h-screen max-h-screen overflow-y-auto rounded-none" : ""}
      >
        <ItemForm data={data} action={!data ? CREATE : UPDATE} close={close} />
      </Modal.Form>
    </Modal>
  );
};

export default ItemFormModal;
