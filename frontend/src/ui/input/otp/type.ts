import { FieldValues, Path } from "react-hook-form";

type OtpInputProps<T extends FieldValues> = {
	name: Path<T>;
	control: any;
	length?: number;
	disabled?: boolean;
};

export type { OtpInputProps };
