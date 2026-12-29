import type { ReactNode } from "react";

type ModalPlacement = "center" | "right";
type FormSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" | "full";

type ModalProps = {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
  classes?: string;
  style?: Record<string, string>;
  hideClose?: boolean;
  placement?: ModalPlacement;
};

type FormProps = {
  children: React.ReactNode;
  title?: string;
  close?: () => void;
  className?: string;
  size?: FormSize;
};

type DetailProps = {
  children: React.ReactNode;
  title?: string;
  close?: () => void;
  className?: string;
  size?: FormSize;
};

export type { ModalProps, FormProps, DetailProps, ModalPlacement, FormSize };
