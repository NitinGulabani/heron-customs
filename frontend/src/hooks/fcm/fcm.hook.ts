"use client";

// import { messaging } from "@/config/firebase";
// import { getToken, onMessage } from "firebase/messaging";
// import { FIREBASE_VAPID_KEY } from "@/config/env";

const useFCM = ({ onToken, onMessageReceive }: { onToken: (token: string) => void; onMessageReceive?: (payload: any) => void }) => {
  // const updateFCM = async () => {
  // 	if (!("Notification" in window)) return;
  // 	let permission = Notification.permission;
  // 	if (permission === "default") {
  // 		permission = await Notification.requestPermission();
  // 	}
  // 	if (permission !== "granted") return;
  // 	const token = await getToken(messaging, {
  // 		vapidKey: FIREBASE_VAPID_KEY,
  // 	});
  // 	if (token) onToken(token);
  // };
  // const listen = () =>
  // 	onMessage(messaging, (payload) => {
  // 		onMessageReceive?.(payload);
  // 	});
  // return { updateFCM, listen };
};

export { useFCM };
