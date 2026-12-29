import DownloadButton from "./download-button";
import DownloadIcon from "./download-icon";
import DownloadPreview from "./download-preview";

const Download = {
  Button: DownloadButton,
  Icon: DownloadIcon,
  Preview: DownloadPreview,
};

export { Download };
export { default as DownloadModal } from "./modal";
export { default as PrintPreview } from "./print-preview";
export { useDocumentAction } from "./hook";
