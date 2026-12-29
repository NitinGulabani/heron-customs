"use client";

import { forwardRef, useImperativeHandle, useState } from "react";

import { motion, AnimatePresence } from "framer-motion";

import type { ToastProps as ToastHandle, ToastType } from "./type";

import { useTheme } from "../theme";

import type { ThemeStatus } from "../theme";

import Logo from "@/assets/svg/logo/logo.svg";

type InternalToast = ToastType & {
  id: string;
};

const statusAlias: Record<string, ThemeStatus> = {
  warn: "warning",
};

const Toast = forwardRef<ToastHandle, object>((_, ref) => {
  const { toast, colors } = useTheme();

  const [toasts, setToasts] = useState<InternalToast[]>([]);

  useImperativeHandle(
    ref,
    () => ({
      show(payload) {
        const id = `${Date.now()}-${Math.random()}`;
        const life = payload.life ?? 1000;

        setToasts((prev) => [
          ...prev,
          {
            ...payload,
            id,
          },
        ]);

        if (life > 0) {
          setTimeout(() => {
            setToasts((prev) => prev.filter((toast) => toast.id !== id));
          }, life);
        }
      },

      clear() {
        setToasts([]);
      },
    }),
    [],
  );

  return (
    <div className="fixed top-4 right-4 z-1000 flex flex-col gap-3">
      <AnimatePresence>
        {toasts.map((item) => {
          const status = statusAlias[item.severity] ?? item.severity;

          const statusClass = colors.status[status as ThemeStatus];

          const life = item.life ?? 1000;

          return (
            <motion.div
              key={item.id}
              initial={{
                opacity: 0,
                y: -12,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              exit={{
                opacity: 0,
                y: -8,
                scale: 0.96,
              }}
              transition={{
                duration: 0.22,
                ease: "easeOut",
              }}
              className={[
                "relative w-[360px] overflow-hidden rounded-xl",
                "bg-foreground text-background",
                "px-5 py-4",
                "shadow-[0_10px_30px_rgba(210,227,96,0.14)]",
                toast.className,
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-background">
                  <Logo
                    width={34}
                    height={34}
                    className="h-8 w-8"
                    aria-hidden
                  />
                </div>

                <div className="min-w-0 flex-1">
                  {item.summary && (
                    <p
                      className={[
                        "text-xs font-bold uppercase tracking-wider",
                        statusClass,
                      ]
                        .filter(Boolean)
                        .join(" ")}
                    >
                      {item.summary}
                    </p>
                  )}

                  <p className="mt-1 text-sm leading-5 text-background">
                    {item.detail}
                  </p>
                </div>
              </div>

              {life > 0 && (
                <div className="absolute inset-x-0 bottom-0 h-1 bg-background/10">
                  <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{
                      duration: life / 1000,
                      ease: "linear",
                    }}
                    className={["h-full bg-current", statusClass]
                      .filter(Boolean)
                      .join(" ")}
                  />
                </div>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
});

Toast.displayName = "Toast";

export default Toast;
