"use client";
import { useCallback, useRef, useState } from "react";
import { MessagePayload, UseMessageOptions } from "./type";
import { FieldError } from "react-hook-form";

const useMessage = (options?: UseMessageOptions) => {
	const { timeoutMs = 3000 } = options || {};

	const timerRef = useRef<NodeJS.Timeout | null>(null);
	const [message, setMessage] = useState<MessagePayload | null>(null);

	const clearMessage = useCallback(() => {
		if (timerRef.current) {
			clearTimeout(timerRef.current);
			timerRef.current = null;
		}
		setMessage(null);
	}, []);

	const showMessage = useCallback(
		(payload: MessagePayload) => {
			clearMessage();
			setMessage(payload);

			if (timeoutMs > 0) {
				timerRef.current = setTimeout(clearMessage, timeoutMs);
			}
		},
		[timeoutMs, clearMessage],
	);

	return {
		message,
		status: message?.status ?? null,
		text: message?.text ?? null,
		showMessage,
		clearMessage,
		timeoutMs,
		error: { message: message?.text } as FieldError,
	};
};

export { useMessage };
