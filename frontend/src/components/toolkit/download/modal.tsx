"use client";

import { Modal } from "@/ui";

import { DownloadModalProps } from "./type";

const DownloadModal = ({ open, close, title = "Preview", children }: DownloadModalProps) => {
  return (
    <Modal open={open} onClose={close} hideClose>
      <Modal.Detail title={title} close={close} size="7xl">
        {children}
      </Modal.Detail>
    </Modal>
  );
};

export default DownloadModal;
