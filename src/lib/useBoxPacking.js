import { useLayoutEffect, useRef } from "react";
import { useCart } from "../context/CartContext";
import { isCookieItem } from "./pricing";

export function useBoxPacking() {
	const { order, addItem, removeItem } = useCart();
	const box = order.boxes[order.active];
	const slotRefs = useRef([]);
	const flight = useRef(null);
	const animations = useRef(new Set());
	useLayoutEffect(() => {
		const running = animations.current;
		return () => {
			for (const animation of running) animation.cancel();
		};
	}, []);
	useLayoutEffect(() => {
		const pending = flight.current;
		flight.current = null;
		if (
			!pending ||
			pending.box !== order.active ||
			box.slots[pending.index]?.name !== pending.name
		)
			return;
		const slot = slotRefs.current[pending.index]?.querySelector("img");
		if (!slot || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
			return;
		const end = slot.getBoundingClientRect();
		if (end.bottom > window.innerHeight || end.top < 0) return;
		const { source } = pending;
		const image = document.createElement("img");
		image.className = "order-flying-cookie";
		image.alt = "";
		image.src = slot.src;
		const diameter = source.width * 0.74;
		const startX = source.left + (source.width - diameter) / 2;
		const startY = source.top + (source.height - diameter) / 2;
		const dx = end.left + end.width / 2 - (startX + diameter / 2);
		const dy = end.top + end.height / 2 - (startY + diameter / 2);
		Object.assign(image.style, {
			left: `${startX}px`,
			top: `${startY}px`,
			width: `${diameter}px`,
		});
		document.body.append(image);
		const duration = 480;
		const fade = slot.animate(
			[{ opacity: 0 }, { opacity: 0, offset: 0.88 }, { opacity: 1 }],
			duration,
		);
		const moving = image.animate(
			[
				{ transform: "translate(0,0) scale(1)" },
				{
					transform: `translate(${dx * 0.48}px,${dy * 0.48 - 26}px) scale(.62)`,
					offset: 0.48,
				},
				{
					transform: `translate(${dx}px,${dy}px) scale(${end.width / diameter})`,
				},
			],
			{ duration, easing: "cubic-bezier(.38,.03,.22,1)" },
		);
		animations.current.add(moving);
		const finish = () => {
			image.remove();
			fade.cancel();
			animations.current.delete(moving);
		};
		moving.onfinish = finish;
		moving.oncancel = finish;
	}, [box.slots, order.active]);

	function add(name, vegan, source) {
		if (isCookieItem(name) && box.slots.length >= box.size) return;
		if (source && isCookieItem(name))
			flight.current = {
				name,
				source: source.getBoundingClientRect(),
				index: box.slots.length,
				box: order.active,
			};
		addItem(name, vegan, true);
	}
	const remove = (name, vegan) => removeItem(name, vegan, true);
	return { box, slotRefs, add, remove };
}
