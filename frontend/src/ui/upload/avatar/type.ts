import { IconButtonProps } from "@/ui/button";

type PreviewDataType = {
  filename: string;
  url: string;
  publicId?: string;
  name?: string;
};

type PreviewButtonProps = {
  choose: IconButtonProps;
  remove: IconButtonProps;
  upload: IconButtonProps;
};

export type { PreviewDataType, PreviewButtonProps };
