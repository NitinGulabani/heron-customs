import { ImageType, UploadBaseProps, UploadedImage } from "..";

type LogoUploadProps = UploadBaseProps<ImageType> & {
	variant: "logo";
	// multiple?: false; // forbidden by design
	crop?: {
		aspectRatio: 1;
	};
	onUpload?: (data: UploadedImage) => void;
	onRemove?: (data: UploadedImage) => void;
};

export type { LogoUploadProps };
