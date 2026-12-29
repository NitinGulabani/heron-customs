import { AvatarSize } from "./type";

const SIZE_MAP: Record<AvatarSize, string> = {
	xs: "w-6 h-6 text-xs",
	sm: "w-8 h-8 p-1 text-xs",
	md: "w-10 h-10 text-base",
	lg: "w-14 h-14 text-lg",
	xl: "w-20 h-20 text-xl",
};

// avatarColor.ts

const AVATAR_COLOR_MAP: Record<string, { bg: string; text: string }> = {
	A: { bg: "bg-red-500/15", text: "text-red-400" },
	B: { bg: "bg-orange-500/15", text: "text-orange-400" },
	C: { bg: "bg-amber-500/15", text: "text-amber-400" },
	D: { bg: "bg-yellow-500/15", text: "text-yellow-400" },
	E: { bg: "bg-lime-500/15", text: "text-lime-400" },
	F: { bg: "bg-green-500/15", text: "text-green-400" },
	G: { bg: "bg-emerald-500/15", text: "text-emerald-400" },
	H: { bg: "bg-teal-500/15", text: "text-teal-400" },
	I: { bg: "bg-cyan-500/15", text: "text-cyan-400" },
	J: { bg: "bg-sky-500/15", text: "text-sky-400" },
	K: { bg: "bg-blue-500/15", text: "text-blue-400" },
	L: { bg: "bg-indigo-500/15", text: "text-indigo-400" },
	M: { bg: "bg-violet-500/15", text: "text-violet-400" },
	N: { bg: "bg-purple-500/15", text: "text-purple-400" },
	O: { bg: "bg-fuchsia-500/15", text: "text-fuchsia-400" },
	P: { bg: "bg-pink-500/15", text: "text-pink-400" },
	Q: { bg: "bg-rose-500/15", text: "text-rose-400" },
	R: { bg: "bg-red-600/15", text: "text-red-300" },
	S: { bg: "bg-orange-600/15", text: "text-orange-300" },
	T: { bg: "bg-amber-600/15", text: "text-amber-300" },
	U: { bg: "bg-yellow-600/15", text: "text-yellow-300" },
	V: { bg: "bg-green-600/15", text: "text-green-300" },
	W: { bg: "bg-teal-600/15", text: "text-teal-300" },
	X: { bg: "bg-cyan-600/15", text: "text-cyan-300" },
	Y: { bg: "bg-blue-600/15", text: "text-blue-300" },
	Z: { bg: "bg-indigo-600/15", text: "text-indigo-300" },
};

const DEFAULT_AVATAR_COLOR = {
	bg: "bg-neutral-700/30",
	text: "text-neutral-300",
};

export { SIZE_MAP, AVATAR_COLOR_MAP, DEFAULT_AVATAR_COLOR };
