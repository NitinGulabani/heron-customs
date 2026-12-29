import type { ToastProps, ToastType } from "./type";

let toastRef: ToastProps | null = null;

export const setToastRef = (ref: ToastProps | null) => {
	toastRef = ref;
};

export const toast = {
	show: (payload: ToastType) => {
		toastRef?.show(payload);
	},

	clear: () => {
		toastRef?.clear();
	},

	success: (message: string) => {
		toastRef?.show({
			severity: "success",
			summary: "Success",
			detail: message,
			life: 3000,
		});
	},

	error: (message: string) => {
		toastRef?.show({
			severity: "error",
			summary: "Error",
			detail: message,
			life: 3000,
		});
	},
};
