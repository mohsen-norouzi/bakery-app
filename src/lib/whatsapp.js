import { bankTransfer } from "./bankTransfer.js";
import { groupItems } from "./orderBoxes.js";
import { orderDateLabel } from "./orderSchedule.js";
import {
	formatCartContents,
	formatEuro,
	getQuote,
	isCookieItem,
} from "./pricing.js";

const WHATSAPP_NUMBER = "34666611091";

export function buildWhatsAppOrderUrl(items = [], boxes = [], schedule) {
	let message = "Hi Bavo! I'd like to place an order";

	if (items.length > 0) {
		const describe = (lines) =>
			lines
				.map(
					(item) =>
						`${item.quantity}x ${item.name}${item.vegan ? " (vegan)" : ""}`,
				)
				.join(", ");
		const packed = boxes.filter((box) => box.slots.length > 0);
		const parts = packed.map(
			(box, index) =>
				`Box ${index + 1} (${box.slots.length} of ${box.size}): ${describe(groupItems(box.slots))}`,
		);
		const extras = items.filter((item) => !isCookieItem(item.name));
		if (extras.length) parts.push(`Extras: ${describe(extras)}`);
		const summary = packed.length ? parts.join("\n") : describe(items);
		const quote = getQuote(items);
		const contents = formatCartContents(quote);

		message += ` for: ${summary}.\n\n${contents} — ${formatEuro(quote.total)}`;
		if (quote.saved > 0) {
			message += ` (was ${formatEuro(quote.was)})`;
		}
		message += ".";
		if (schedule) {
			message += `\n\nPreferred time: ${orderDateLabel(schedule.date)}, ${schedule.window.start}–${schedule.window.end} (Barcelona time).`;
			if (schedule.paid) {
				message += `\n\nI've paid ${formatEuro(quote.total)} by bank transfer.`;
			}
			if (bankTransfer.accountHolder) message += `\nAccount holder: ${bankTransfer.accountHolder}`;
			message += `\nIBAN: ${bankTransfer.iban}`;
		}
	} else {
		message += ".";
	}

	return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
