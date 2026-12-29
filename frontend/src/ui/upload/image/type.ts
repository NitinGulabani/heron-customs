type ImageItemProps = {
	id: string | number;

	src?: string;
	label?: string;
	publicId?: string;

	multiple?: boolean;

	onUpload?: (files: File[]) => void;
	onRemove?: (publicId?: string) => void;
	onLabelChange?: (label: string) => void;
};

export type { ImageItemProps };
