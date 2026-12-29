import { IconKey } from "@/ui/icon";
import { UploadVariant } from "../../enum";
import { EmptyStateMap } from "./type";

const LABEL_MAP: Record<UploadVariant, { single: string; multiple: string }> = {
  [UploadVariant.IMAGE]: {
    single: "image",
    multiple: "images",
  },
  [UploadVariant.VIDEO]: {
    single: "video",
    multiple: "videos",
  },
  [UploadVariant.DOCUMENT]: {
    single: "document",
    multiple: "documents",
  },
  [UploadVariant.AVATAR]: {
    single: "avatar",
    multiple: "avatars",
  },
  [UploadVariant.LOGO]: {
    single: "logo",
    multiple: "logos",
  },
};

const ICON_MAP: Record<UploadVariant, IconKey> = {
  [UploadVariant.IMAGE]: "fileImage",
  [UploadVariant.VIDEO]: "video",
  [UploadVariant.DOCUMENT]: "file",
  [UploadVariant.AVATAR]: "fileImage",
  [UploadVariant.LOGO]: "fileImage",
};

const TITLE_MAP: Record<UploadVariant, string> = {
  [UploadVariant.IMAGE]: "Media Library",
  [UploadVariant.VIDEO]: "Video Library",
  [UploadVariant.DOCUMENT]: "Documents",
  [UploadVariant.AVATAR]: "Avatar",
  [UploadVariant.LOGO]: "Logo",
};

const EMPTY_STATE_MAP: Record<UploadVariant, EmptyStateMap> = {
  [UploadVariant.IMAGE]: {
    icon: "image",
    label: "Drop images to upload",
    description: "Drag & drop images here, or browse from your device.",
  },
  [UploadVariant.VIDEO]: {
    icon: "video",
    label: "Drop videos to upload",
    description: "Drag & drop videos here, or browse from your device.",
  },
  [UploadVariant.DOCUMENT]: {
    icon: "file",
    label: "Drop documents to upload",
    description: "Drag & drop documents here, or browse from your device.",
  },
  [UploadVariant.AVATAR]: {
    icon: "fileImage",
    label: "Drop avatar to upload",
    description: "Drag & drop an avatar here, or browse from your device.",
  },
  [UploadVariant.LOGO]: {
    icon: "fileImage",
    label: "Drop logo to upload",
    description: "Drag & drop a logo here, or browse from your device.",
  },
};
export { LABEL_MAP, ICON_MAP, TITLE_MAP, EMPTY_STATE_MAP };
