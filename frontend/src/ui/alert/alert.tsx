"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Icon } from "../icon";
import type { AlertProps } from "./type";
import { Button } from "../button";
import { ICONS, ICON_COLORS, CONFIRM_VARIANT } from "./constant";
const Alert = ({ isOpen, type = "warning", message, confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, onCancel }: AlertProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="alert-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="alert-panel"
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 24,
            }}
          >
            <Icon icon={ICONS[type]} className={`alert-icon ${ICON_COLORS[type]}`} />

            <h3 className="alert-message">{message}</h3>

            <div className="alert-actions">
              <Button type="button" onClick={onConfirm} variant={CONFIRM_VARIANT[type]} fullWidth label={confirmLabel} />

              {onCancel && <Button type="button" label={cancelLabel} onClick={onCancel} variant="secondary" className="w-full" />}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Alert;
