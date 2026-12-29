"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { ModalProps } from "./type";
import { Form } from "./form";
import { Icon } from "../icon";
import { useTheme } from "../theme";
import { Detail } from "./view";

const Modal = ({ open, onClose, children, classes, style, hideClose = true, placement = "center" }: ModalProps) => {
  const { modal } = useTheme();
  const [mounted, setMounted] = useState(false);

  const isRight = placement === "right";

  useEffect(() => {
    setMounted(true);
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Lock Page Scroll
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!open) {
      return;
    }

    const html = document.documentElement;
    const body = document.body;

    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
    };
  }, [open]);

  if (!mounted || !open) {
    return null;
  }

  return createPortal(
    <div
      onClick={onClose}
      style={style}
      className={`fixed inset-0 z-999 overflow-y-auto ${
        isRight ? "flex items-start justify-end" : "flex items-center justify-center py-8"
      } ${modal.overlayClassName} ${classes}`}
    >
      {!hideClose && <Icon icon="close" className={`fixed right-3 top-3 z-10 size-7 rounded-md p-1 ${modal.closeClassName}`} onClick={onClose} />}

      <div onClick={(e) => e.stopPropagation()} className={isRight ? "min-h-screen w-full max-w-sm border-l border-border bg-background" : "w-full"}>
        <div className="mx-auto w-auto max-w-full">{children}</div>
      </div>
    </div>,
    document.body,
  );
};

Modal.Form = Form;
Modal.Detail = Detail;

export default Modal;
