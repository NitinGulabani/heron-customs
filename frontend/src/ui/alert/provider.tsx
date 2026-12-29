"use client";

import { useCallback, useEffect, useState } from "react";
import Alert from "./alert";
import { setAlertRef, type AlertRequest } from "./service";
import type { AlertType } from "./type";

type AlertState = AlertRequest & {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const defaultState: AlertState = {
  isOpen: false,
  message: "",
  type: "warning",
  confirmLabel: "Confirm",
  cancelLabel: "Cancel",
  onConfirm: () => undefined,
  onCancel: () => undefined,
};

export default function AlertProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AlertState>(defaultState);

  const close = useCallback(() => {
    setState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const open = useCallback(
    (request: AlertRequest & { onConfirm: () => void; onCancel: () => void }) => {
      setState({
        isOpen: true,
        message: request.message,
        type: (request.type ?? "warning") as AlertType,
        confirmLabel: request.confirmLabel ?? "Confirm",
        cancelLabel: request.cancelLabel ?? "Cancel",
        onConfirm: () => {
          request.onConfirm();
          close();
        },
        onCancel: () => {
          request.onCancel();
          close();
        },
      });
    },
    [close],
  );

  useEffect(() => {
    setAlertRef({ open });
    return () => setAlertRef(null);
  }, [open]);

  return (
    <>
      {children}
      <Alert
        isOpen={state.isOpen}
        type={state.type}
        message={state.message}
        confirmLabel={state.confirmLabel}
        cancelLabel={state.cancelLabel}
        onConfirm={state.onConfirm}
        onCancel={state.onCancel}
      />
    </>
  );
}
