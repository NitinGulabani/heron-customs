import { FieldValues, Path } from "react-hook-form";

type TextareaType<T extends FieldValues> = {
	name: Path<T>;
	control: any;
	placeholder?: string;
	label?: string;
	required?: boolean;
	classes?: string;
	error?: any;
	disabled?: boolean;
	readonly?: boolean;
	rows?: number;
	length?: number;
};

export type { TextareaType };
