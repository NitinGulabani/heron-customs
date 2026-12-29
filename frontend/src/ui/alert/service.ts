import type { AlertType } from "./type";

type AlertRequest = {
  message: string;
  type?: AlertType;
  confirmLabel?: string;
  cancelLabel?: string;
};

type AlertController = {
  open: (request: AlertRequest & { onConfirm: () => void; onCancel: () => void }) => void;
};

let alertRef: AlertController | null = null;

export const setAlertRef = (ref: AlertController | null) => {
  alertRef = ref;
};

export const alert = {
  confirm: (request: AlertRequest) => {
    return new Promise<boolean>((resolve) => {
      if (!alertRef) {
        resolve(false);
        return;
      }

      alertRef.open({
        ...request,
        onConfirm: () => resolve(true),
        onCancel: () => resolve(false),
      });
    });
  },
};

export type { AlertRequest, AlertController };
