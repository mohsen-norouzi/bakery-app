import { isCookieItem } from "./pricing.js";

export const BOX_SIZES = [4, 6, 12];
const newBox = () => ({ size: 6, slots: [] });
export const newOrder = () => ({ boxes: [newBox()], active: 0, extras: [] });

export function groupItems(units) {
	const lines = [];
	for (const { name, vegan } of units) {
		const match = lines.find(
			(line) => line.name === name && line.vegan === vegan,
		);
		if (match) match.quantity += 1;
		else lines.push({ name, vegan, quantity: 1 });
	}
	return lines;
}

// Packing keeps brownies and cookie boxes separately. The ticket follows the
// order customers chose the treats, including orders that span several packs.
export function getOrderItems(order) {
	const units = [...order.boxes.flatMap((box) => box.slots), ...order.extras];
	units.sort((a, b) => (a.sequence ?? -1) - (b.sequence ?? -1));
	return groupItems(units);
}

function editBox(order, index, box) {
	return {
		...order,
		boxes: order.boxes.map((old, i) => (i === index ? box : old)),
	};
}

export function updateOrder(order, action) {
	const { boxes, active } = order;
	const box = boxes[active];
	const matches = (unit) =>
		unit.name === action.name && unit.vegan === action.vegan;
	switch (action.type) {
		case "select":
			return boxes[action.index] ? { ...order, active: action.index } : order;
		case "new": {
			const empty = boxes.findIndex((entry) => entry.slots.length === 0);
			if (empty !== -1) return { ...order, active: empty };
			return { ...order, boxes: [...boxes, newBox()], active: boxes.length };
		}
		case "resize":
			if (!BOX_SIZES.includes(action.size) || box.slots.length > action.size)
				return order;
			return editBox(order, active, { ...box, size: action.size });
		case "add": {
			const sequence = order.nextSequence ?? 0;
			const unit = { name: action.name, vegan: action.vegan, sequence };
			const next = { ...order, nextSequence: sequence + 1 };
			if (!isCookieItem(unit.name))
				return { ...next, extras: [...order.extras, unit] };
			let index = active;
			if (box.slots.length >= box.size) {
				if (action.onlyActive) return order;
				index = boxes.findIndex((entry) => entry.slots.length < entry.size);
				if (index === -1)
					return {
						...next,
						boxes: [...boxes, { ...newBox(), slots: [unit] }],
						active: boxes.length,
					};
			}
			const target = boxes[index];
			return {
				...editBox(next, index, { ...target, slots: [...target.slots, unit] }),
				active: index,
			};
		}
		case "remove": {
			if (!isCookieItem(action.name)) {
				const last = order.extras.findLastIndex(matches);
				return { ...order, extras: order.extras.filter((_, i) => i !== last) };
			}
			const index =
				box.slots.some(matches) || action.onlyActive
					? active
					: boxes.findLastIndex((entry) => entry.slots.some(matches));
			if (index < 0) return order;
			const target = boxes[index];
			const last = target.slots.findLastIndex(matches);
			if (last < 0) return order;
			return editBox(order, index, {
				...target,
				slots: target.slots.filter((_, i) => i !== last),
			});
		}
		default:
			return order;
	}
}
