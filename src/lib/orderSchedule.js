export const ORDER_WINDOWS = [
	{ start: "10:00", end: "12:00" },
	{ start: "12:00", end: "14:00" },
	{ start: "14:00", end: "16:00" },
	{ start: "16:00", end: "18:00" },
];

const barcelona = new Intl.DateTimeFormat("en-GB", {
	timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit",
	hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function localDateTime(instant) {
	const parts = Object.fromEntries(barcelona.formatToParts(instant).map(({ type, value }) => [type, value]));
	return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

export function bakeryClock(now = new Date()) {
	// Count elapsed hours across daylight-saving changes. Windows start on exact minutes.
	const minute = 60_000;
	const cutoff = Math.ceil(now.getTime() / minute) * minute + 24 * 60 * minute;
	return { today: localDateTime(now).date, earliest: localDateTime(cutoff) };
}

// Calendar values are civil dates. UTC arithmetic keeps them independent of the customer's time zone.
export function calendarDate(day) {
	return new Date(day + "T00:00:00Z");
}

export function shiftDay(day, offset) {
	const stamp = calendarDate(day);
	stamp.setUTCDate(stamp.getUTCDate() + offset);
	return stamp.toISOString().slice(0, 10);
}

export function monthStart(day, offset = 0) {
	const stamp = calendarDate(day);
	stamp.setUTCMonth(stamp.getUTCMonth() + offset, 1);
	return stamp.toISOString().slice(0, 10);
}

export function firstOrderDay({ earliest }) {
	return earliest.time > ORDER_WINDOWS.at(-1).start ? shiftDay(earliest.date, 1) : earliest.date;
}

export function availableOrderWindows(day, { earliest }) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < earliest.date) return [];
	const date = calendarDate(day);
	if (Number.isNaN(date.valueOf()) || !date.toISOString().startsWith(day + "T")) return [];
	return day === earliest.date ? ORDER_WINDOWS.filter(slot => slot.start >= earliest.time) : ORDER_WINDOWS;
}

const longDate = new Intl.DateTimeFormat("en-GB", {
	weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});
export const orderDateLabel = day => longDate.format(calendarDate(day));
