"use client";
import type { ToastProps } from "@/ui/toast";
import { toast } from "@/ui/toast/service";
import { useState, useCallback, useEffect, RefObject } from "react";

const useToast = () => {
  const [message, setMessage] = useState("");
  const [type, setType] = useState<string | null>(null); // 'success' | 'error' | null
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const showMessage = (
    toastRef: RefObject<ToastProps | null> | null | undefined,
    severity: "success" | "error" | "warn" | "info",
    summary: string,
    detail: string,
  ) => {
    const payload = { severity, summary, detail, life: 1000 };
    const localToast = toastRef?.current;

    if (localToast) {
      localToast.show(payload);
      return;
    }

    toast.show(payload);
  };

  // Start loading manually
  const startLoading = useCallback(() => {
    setLoading(true);
    setIsOpen(false);
    setMessage("");
    setType(null);
  }, []);

  // Close popup manually
  const close = useCallback(() => {
    setIsOpen(false);
    setMessage("");
    setType(null);
  }, []);

  // Auto-close error messages after 3 seconds
  useEffect(() => {
    if (isOpen && type === "error") {
      const timer = setTimeout(() => {
        setIsOpen(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, type]);

  return {
    message,
    type,
    isOpen,
    loading,
    showMessage,
    startLoading,
    close,
  };
};

export { useToast };
