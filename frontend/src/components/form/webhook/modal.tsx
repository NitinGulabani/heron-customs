import { useState } from "react";

import { Modal } from "@/ui/modal";

import { NewWebhookType } from "@/types/webhook";

import { SecretOnce } from "../api-key/created";
import WebhookForm from "./form";

const WebhookFormModal = ({ open, close }: { open: boolean; close: () => void }) => {
  const [created, setCreated] = useState<NewWebhookType | null>(null);

  const finish = () => {
    setCreated(null); // the secret must not stay in memory
    close();
  };

  return (
    // A click beside the window would lose the secret, so it only closes the form
    <Modal open={open} onClose={created ? undefined : finish}>
      <Modal.Form title={created ? "The webhook's secret" : "Add Webhook"} close={finish} size="lg">
        {created ? (
          <SecretOnce
            name="secret"
            value={created.secret}
            hint="The partner needs it to check that messages come from Heron. If it gets lost, delete the webhook and add it again."
            close={finish}
          />
        ) : (
          <WebhookForm onCreated={setCreated} />
        )}
      </Modal.Form>
    </Modal>
  );
};

export default WebhookFormModal;
