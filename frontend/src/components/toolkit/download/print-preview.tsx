"use client";

import { useRef } from "react";

import { Modal } from "@/ui";

type PrintPreviewProps = {
  open: boolean;
  close: () => void;
  url?: string | null;
};

const PrintPreview = ({ open, close, url }: PrintPreviewProps) => {
  const frame = useRef<HTMLIFrameElement>(null);

  return (
    <>
      {url && (
        <Modal
          open={open}
          onClose={close}
          classes="w-full flex justify-center items-center"
        >
          <div
            className="w-full h-full flex justify-center items-center"
            onClick={close}
          >
            <div
              className="w-full max-w-6xl mx-auto"
              onClick={(event) => event.stopPropagation()}
            >
              <iframe
                ref={frame}
                title="Quotation print preview"
                src={url}
                className="h-[75vh] w-full rounded-md border border-border"
              />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default PrintPreview;
