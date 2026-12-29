import { DURATION_MAP } from "./constant";

const normalize = (value: Date | string | number) => {
	return value instanceof Date ? value : new Date(value);
};

 const setDuration = (
	duration: string,
	from: Date | string | number = new Date(),
) => {
	const date = normalize(from);

	const matches = duration.matchAll(
		/(\d+)\s*(y|mo|w|d|h|m|s)/gi,
	);

	let milliseconds = 0;

	for (const [, value, unit] of matches) {
		milliseconds += Number(value) * DURATION_MAP[unit];
	}

	return new Date(date.getTime() + milliseconds);
};

const getDuration = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	const difference = Math.abs(
		normalize(end).getTime() - normalize(start).getTime(),
	);

	let remaining = Math.floor(difference / 1000);

	const years = Math.floor(remaining / 31536000);
	remaining %= 31536000;

	const months = Math.floor(remaining / 2592000);
	remaining %= 2592000;

	const weeks = Math.floor(remaining / 604800);
	remaining %= 604800;

	const days = Math.floor(remaining / 86400);
	remaining %= 86400;

	const hours = Math.floor(remaining / 3600);
	remaining %= 3600;

	const minutes = Math.floor(remaining / 60);
	remaining %= 60;

	const seconds = remaining;

	return {
		years,
		months,
		weeks,
		days,
		hours,
		minutes,
		seconds,
		milliseconds: difference,
	};
};

const getAge = (dateOfBirth: Date | string | number) => {
	return getDuration(dateOfBirth, new Date()).years;
};

const getRemainingTime = (value: Date | string | number) => {
	const target = normalize(value);

	if (target.getTime() <= Date.now()) {
		return null;
	}

	return getDuration(new Date(), target);
};

const isExpired = (value: Date | string | number) => {
	return normalize(value).getTime() <= Date.now();
};

const isFuture = (value: Date | string | number) => {
	return normalize(value).getTime() > Date.now();
};

const isPast = (value: Date | string | number) => {
	return normalize(value).getTime() < Date.now();
};

const isToday = (value: Date | string | number) => {
	const date = normalize(value);

	const today = new Date();

	return (
		date.getDate() === today.getDate() &&
		date.getMonth() === today.getMonth() &&
		date.getFullYear() === today.getFullYear()
	);
};

const isSameDay = (
	first: Date | string | number,
	second: Date | string | number,
) => {
	const date1 = normalize(first);
	const date2 = normalize(second);

	return (
		date1.getDate() === date2.getDate() &&
		date1.getMonth() === date2.getMonth() &&
		date1.getFullYear() === date2.getFullYear()
	);
};

export {
	setDuration,
	getDuration,
	getAge,
	getRemainingTime,
	isExpired,
	isFuture,
	isPast,
	isToday,
	isSameDay,
};
