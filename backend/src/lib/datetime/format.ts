import { ELAPSED_UNITS } from "./constant";

const normalize = (value: Date | string | number) => {
	return value instanceof Date ? value : new Date(value);
};

const toDate = (value: Date | string | number, locale = "en-IN") => {
	return normalize(value).toLocaleDateString(locale, {
		day: "2-digit",
		month: "short",
		year: "numeric",
	});
};

const toTime = (value: Date | string | number, locale = "en-IN") => {
	return normalize(value).toLocaleTimeString(locale, {
		hour: "2-digit",
		minute: "2-digit",
		hour12: true,
	});
};

const toDateTime = (value: Date | string | number, locale = "en-IN") => {
	return `${toDate(value, locale)} ${toTime(value, locale)}`;
};

const toMonthYear = (value: Date | string | number, locale = "en-IN") => {
	return normalize(value).toLocaleDateString(locale, {
		month: "short",
		year: "numeric",
	});
};

const toYear = (value: Date | string | number) => {
	return normalize(value).getFullYear().toString();
};

const toMilliseconds = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return normalize(end).getTime() - normalize(start).getTime();
};

const toSeconds = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toMilliseconds(start, end) / 1000);
};

const toMinutes = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toMilliseconds(start, end) / 60000);
};

const toHours = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toMilliseconds(start, end) / 3600000);
};

const toDays = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toMilliseconds(start, end) / 86400000);
};

const toWeeks = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toMilliseconds(start, end) / (86400000 * 7));
};

const toMonths = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toDays(start, end) / 30);
};

const toYears = (
	start: Date | string | number,
	end: Date | string | number = new Date(),
) => {
	return Math.floor(toDays(start, end) / 365);
};

const toISO = (value: Date | string | number) => {
	return normalize(value).toISOString().split("T")[0];
};

const toTimestamp = (value: Date | string | number) => {
	return normalize(value).toISOString();
};

const toElapsedTime = (value: Date | string | number) => {
	const seconds = Math.floor(
		(Date.now() - normalize(value).getTime()) / 1000,
	);

	if (seconds < 60) {
		return "Just now";
	}

	for (const [label, unit] of ELAPSED_UNITS) {
		if (seconds >= unit) {
			const amount = Math.floor(seconds / unit);

			return `${amount} ${label}${amount > 1 ? "s" : ""} ago`;
		}
	}

	return "Just now";
};

const toDayStart = (value: Date | string | number) => {
	const date = normalize(value);

	return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
};

const toDayEnd = (value: Date | string | number) => {
	const date = normalize(value);

	return new Date(
		Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 23, 59, 59, 999),
	);
};

const toDateKey = (value: Date | string | number) => {
	const date = normalize(value);
	const month = String(date.getUTCMonth() + 1).padStart(2, "0");
	const day = String(date.getUTCDate()).padStart(2, "0");

	return `${date.getUTCFullYear()}-${month}-${day}`;
};

const toThisMonth = () => {
	const now = new Date();

	return {
		fromDate: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
		toDate: toDayEnd(now),
	};
};

export {
	toDate,
	toTime,
	toDateTime,
	toMonthYear,
	toYear,
	toDayStart,
	toDayEnd,
	toDateKey,
	toThisMonth,
	toMilliseconds,
	toSeconds,
	toMinutes,
	toHours,
	toDays,
	toWeeks,
	toMonths,
	toYears,
	toISO,
	toTimestamp,
	toElapsedTime,
};
