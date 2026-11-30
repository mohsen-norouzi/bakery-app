import assert from "node:assert/strict";
import test from "node:test";
import {
	getOrderItems,
	groupItems,
	newOrder,
	updateOrder,
} from "./orderBoxes.js";
import { formatEuro, getQuote } from "./pricing.js";
import { buildWhatsAppOrderUrl } from "./whatsapp.js";

const name = "Sea Salt Chocolate Chip";
const add = { type: "add", name, vegan: false, onlyActive: true };

test("packing preserves cookie order and never drops cookies when a smaller box is selected", () => {
	let order = newOrder();
	assert.equal(order.boxes[0].size, 6);
	for (let i = 0; i < 6; i++)
		order = updateOrder(order, { ...add, vegan: i % 2 === 1 });
	assert.equal(updateOrder(order, add), order);
	assert.equal(updateOrder(order, { type: "resize", size: 4 }), order);
	order = updateOrder(order, { type: "resize", size: 12 });
	assert.deepEqual(
		groupItems(order.boxes[0].slots).map((line) => line.quantity),
		[3, 3],
	);
	order = updateOrder(order, { ...add, type: "remove", vegan: true });
	assert.deepEqual(
		order.boxes[0].slots.map((unit) => unit.vegan),
		[false, true, false, true, false],
	);
});

test("checkout retains each box size, vegan flavours, extras and the existing order price", () => {
	let order = updateOrder(newOrder(), { type: "resize", size: 4 });
	for (let i = 0; i < 4; i++) order = updateOrder(order, add);
	order = updateOrder(order, { type: "new" });
	order = updateOrder(order, { type: "resize", size: 12 });
	order = updateOrder(order, { ...add, vegan: true });
	order = updateOrder(order, { ...add, name: "Fudgy Brownie" });
	assert.equal(order.boxes[1].slots.length, 1);
	const items = groupItems([
		...order.boxes.flatMap((box) => box.slots),
		...order.extras,
	]);
	const summary = new URL(
		buildWhatsAppOrderUrl(items, order.boxes),
	).searchParams.get("text");
	assert.match(summary, /Box 1 \(4 of 4\): 4x Sea Salt Chocolate Chip/);
	assert.match(
		summary,
		/Box 2 \(1 of 12\): 1x Sea Salt Chocolate Chip \(vegan\)/,
	);
	assert.match(summary, /Extras: 1x Fudgy Brownie/);
	assert.ok(summary.includes(formatEuro(getQuote(items).total)));
});

test("adding from the catalogue can start another box and removing never duplicates a unit", () => {
	let order = newOrder();
	for (let i = 0; i < 7; i++)
		order = updateOrder(order, { ...add, onlyActive: false });
	assert.deepEqual(
		order.boxes.map((box) => box.slots.length),
		[6, 1],
	);
	order = updateOrder(order, { ...add, type: "remove" });
	order = updateOrder(order, { ...add, type: "remove", onlyActive: false });
	assert.deepEqual(
		order.boxes.map((box) => box.slots.length),
		[5, 0],
	);
	order = updateOrder(order, { type: "new" });
	assert.equal(order.active, 1);
	assert.equal(order.boxes.length, 2);
});

test("the treat ticket keeps first-picked order across pack boundaries and counts repeats and brownies", () => {
	const brownie = { ...add, name: "Fudgy Brownie", onlyActive: false };
	let order = updateOrder(newOrder(), add);
	order = updateOrder(order, brownie);
	for (let i = 0; i < 12; i++)
		order = updateOrder(order, { ...add, onlyActive: false });
	order = updateOrder(order, {
		...add,
		name: "Hazelnut + Chocolate",
		onlyActive: false,
	});
	order = updateOrder(order, brownie);
	assert.deepEqual(
		getOrderItems(order).map(({ name, quantity }) => [name, quantity]),
		[
			[name, 13],
			["Fudgy Brownie", 2],
			["Hazelnut + Chocolate", 1],
		],
	);
	order = updateOrder(order, { ...brownie, type: "remove" });
	assert.equal(getQuote(getOrderItems(order)).count, 15);
});
