import assert from "node:assert/strict";
import test from "node:test";
import { bankTransfer } from "./bankTransfer.js";
import { availableOrderWindows, bakeryClock, firstOrderDay, monthStart, orderDateLabel, shiftDay } from "./orderSchedule.js";
import { buildWhatsAppOrderUrl } from "./whatsapp.js";

test("the four two-hour windows remain available on dates at least 24 hours ahead", () => {
	const clock = bakeryClock(new Date("2026-12-02T01:44:00+01:00"));
	const expected = [
		{ start: "10:00", end: "12:00" }, { start: "12:00", end: "14:00" },
		{ start: "14:00", end: "16:00" }, { start: "16:00", end: "18:00" },
	];
	assert.equal(clock.today, "2026-12-02");
	assert.equal(firstOrderDay(clock), "2026-12-03");
	assert.deepEqual(availableOrderWindows("2026-12-03", clock), expected);
	assert.deepEqual(availableOrderWindows("2026-12-18", clock), expected);
	for (const date of ["", "2026-11-30", clock.today, "2027-02-29", "2026-12-32"]) {
		assert.deepEqual(availableOrderWindows(date, clock), []);
	}
});

test("a window must start at least 24 hours after the order, including at the final cutoff", () => {
	for (const [time, starts] of [
		["10:00:00", ["10:00", "12:00", "14:00", "16:00"]],
		["10:00:00.001", ["12:00", "14:00", "16:00"]],
		["12:00:00", ["12:00", "14:00", "16:00"]],
		["13:44:00", ["14:00", "16:00"]], ["16:00:00", ["16:00"]],
		["16:00:00.001", []], ["20:00:00", []], ["23:59:59", []],
	]) {
		const clock = bakeryClock(new Date(`2026-12-31T${time}+01:00`));
		assert.deepEqual(availableOrderWindows("2027-01-01", clock).map(slot => slot.start), starts);
		assert.equal(firstOrderDay(clock), starts.length ? "2027-01-01" : "2027-01-02");
		assert.equal(availableOrderWindows("2027-01-02", clock).length, 4);
	}
	assert.equal(monthStart("2027-01-31", -1), "2026-12-01");
	assert.equal(shiftDay("2028-03-01", -1), "2028-02-29");
});

test("the cutoff uses 24 elapsed hours across both Barcelona clock changes", () => {
	const spring = bakeryClock(new Date("2026-03-28T10:00:00+01:00"));
	assert.deepEqual(spring.earliest, { date: "2026-03-29", time: "11:00" });
	assert.equal(availableOrderWindows("2026-03-29", spring)[0].start, "12:00");
	const autumn = bakeryClock(new Date("2026-10-24T16:30:00+02:00"));
	assert.deepEqual(autumn.earliest, { date: "2026-10-25", time: "15:30" });
	assert.equal(availableOrderWindows("2026-10-25", autumn)[0].start, "16:00");
});

test("WhatsApp includes the chosen date and full range with the original order details", () => {
	const date = "2026-12-18";
	const items = [{ name: "Red Velvet", quantity: 4, vegan: true }];
	const clock = bakeryClock(new Date("2026-12-16T09:00:00Z"));
	for (const window of availableOrderWindows(date, clock)) {
		const url = new URL(buildWhatsAppOrderUrl(items, [], { date, window, paid: true }));
		const message = url.searchParams.get("text");
		assert.match(message, /4x Red Velvet \(vegan\)/);
		assert.match(message, /4 cookies — €14\.50/);
		assert.ok(message.includes(`Preferred time: ${orderDateLabel(date)}, ${window.start}–${window.end} (Barcelona time).`));
		assert.ok(message.includes(`IBAN: ${bankTransfer.iban}`));
		assert.ok(message.includes("I've paid €14.50 by bank transfer."));
		assert.doesNotMatch(message, /receipt/i);
		const unpaid = new URL(buildWhatsAppOrderUrl(items, [], { date, window })).searchParams.get("text");
		assert.doesNotMatch(unpaid, /I've paid|transfer receipt/);
	}
	assert.doesNotMatch(buildWhatsAppOrderUrl(), /Preferred time/);
	assert.doesNotMatch(buildWhatsAppOrderUrl(items), /IBAN/);
});
