import { UploadProps, UploadedFile } from "../base/type";
import { UploadValue } from "../type";

type LogoUploadProps = UploadProps<UploadValue> & {
	variant: "logo";
	// multiple?: false; // forbidden by design
	crop?: {
		aspectRatio: 1;
	};
	onUpload?: (data: UploadedFile) => void;
	onRemove?: (data: UploadedFile) => void;
};

export type { LogoUploadProps };
