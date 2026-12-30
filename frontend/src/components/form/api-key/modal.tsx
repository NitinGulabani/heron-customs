import { useState } from "react";

import { Modal } from "@/ui/modal";

import { NewApiKeyType } from "@/types/api-key";

import { SecretOnce } from "./created";
import ApiKeyForm from "./form";
import { ApiKeyFormModalProps } from "./type";

const ApiKeyFormModal = ({ open, close }: ApiKeyFormModalProps) => {
  const [created, setCreated] = useState<NewApiKeyType | null>(null);

  const finish = () => {
    setCreated(null); // the key must not stay in memory
    close();
  };

  return (
    // A click beside the window would lose the new key, so it only closes the form
    <Modal open={open} onClose={created ? undefined : finish}>
      <Modal.Form title={created ? "Your new API key" : "Add API Key"} close={finish} size="lg">
        {created ? (
          <SecretOnce
            name="key"
            value={created.key}
            hint="If it gets lost, revoke it and create a new one."
            close={finish}
          />
        ) : (
          <ApiKeyForm onCreated={setCreated} />
        )}
      </Modal.Form>
    </Modal>
  );
};

export default ApiKeyFormModal;
