"use client";

import { useCallback, type ReactNode } from "react";

import Toast from "./toast";
import { setToastRef } from "./service";
import type { ToastProps } from "./type";

export default function ToastProvider({
	children,
}: {
	children: ReactNode;
}) {
	const handleRef = useCallback((instance: ToastProps | null) => {
		setToastRef(instance);
	}, []);

	return (
		<>
			{children}
			<Toast ref={handleRef} />
		</>
	);
}
