type AlertType = "warning" | "success" | "info" | "error";

type AlertProps = {
	isOpen: boolean;
	type?: AlertType; // default: warning
	message: string;
	confirmLabel?: string; // default: "Yes"
	cancelLabel?: string; // default: "No"
	onConfirm: () => void;
	onCancel?: () => void; // optional for single button alerts
};

export type { AlertProps, AlertType };
