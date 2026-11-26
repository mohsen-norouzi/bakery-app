import { useLayoutEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";

export const ticketPlaces = [0, 1, 2, 3];
const reduceMotion = "(prefers-reduced-motion: reduce)";

// Measure the artwork inside its box. The wide brownie sits at the bottom
// of the stage but is centred in both the picker and the ticket.
function artworkBounds(element, bottomAligned = false) {
	const box = element.getBoundingClientRect();
	const ratio = element.naturalWidth / element.naturalHeight || 1;
	const width = Math.min(box.width, box.height * ratio);
	const height = width / ratio;
	return {
		x: box.left + box.width / 2,
		y: bottomAligned ? box.bottom - height / 2 : box.top + box.height / 2,
		width,
		height,
	};
}

function flyToSlot({ source, origin, newLine }, destination, running) {
	const end = artworkBounds(destination);
	if (!origin.width || !end.width) return;
	// Copy the already decoded photo, including the actual cutout on the hero
	// canvas. No network or decode delay between the click and liftoff.
	const copy = document.createElement("canvas");
	copy.width = Math.min(
		1000,
		Math.ceil(origin.width * window.devicePixelRatio),
	);
	copy.height = Math.max(
		1,
		Math.round((copy.width * origin.height) / origin.width),
	);
	const context = copy.getContext("2d");
	if (!context) return;
	context.drawImage(source, 0, 0, copy.width, copy.height);
	copy.className = "treat-in-flight";
	copy.setAttribute("aria-hidden", "true");
	Object.assign(copy.style, {
		left: `${origin.x - origin.width / 2}px`,
		top: `${origin.y - origin.height / 2}px`,
		width: `${origin.width}px`,
		height: `${origin.height}px`,
	});

	const dx = end.x - origin.x;
	const dy = end.y - origin.y;
	const distance = Math.hypot(dx, dy);
	const lift = Math.min(
		125,
		distance * 0.16,
		Math.max(0, Math.min(origin.y, end.y) - 30),
	);
	const ratio = end.width / origin.width;
	const turn = dx < 0 ? -360 : 360;
	const duration = Math.min(850, Math.max(550, 440 + distance * 0.38));
	// Sample a single curved trajectory. The browser plays only transforms,
	// with no per-frame DOM reads or handoff between separate tweens.
	const frames = Array.from({ length: 33 }, (_, i) => {
		const t = i / 32;
		const y = dy * t - 4 * lift * t * (1 - t);
		return {
			transform: `translate3d(${dx * t}px,${y}px,0) rotate(${turn * t}deg) scale(${ratio ** t})`,
		};
	});

	document.body.append(copy);
	const hide =
		newLine &&
		destination.animate([{ opacity: 0 }, { opacity: 0 }], {
			duration,
			fill: "both",
		});
	const flight = copy.animate(frames, {
		duration,
		easing: "cubic-bezier(.36,.04,.18,1)",
		fill: "both",
	});
	const clear = () => {
		running.delete(flight);
		if (hide) hide.cancel();
		copy.remove();
	};
	flight.onfinish = () => {
		clear();
		if (destination.isConnected) {
			destination.animate(
				[
					{ transform: "scale(1)" },
					{ transform: "scale(1.10)", offset: 0.38 },
					{ transform: "scale(1)" },
				],
				{ duration: 230, easing: "ease-out" },
			);
		}
	};
	flight.oncancel = clear;
	running.set(flight, destination);
}

export function useTreatFlight(rootRef) {
	const { items, addItem } = useCart();
	const [page, setPage] = useState(0);
	const pending = useRef([]);
	const running = useRef(new Map());

	function addTreat(product, vegan = false) {
		const index = items.findIndex(
			(item) => item.name === product.name && item.vegan === vegan,
		);
		const scope = rootRef.current;
		const hero = scope.querySelector(
			`.rolling-stage[data-resting] .rolling-cookie[data-product="${product.image}"][data-featured="true"]`,
		);
		const source =
			hero?.querySelector(".rolling-photo") ??
			scope.querySelector(
				`.rolling-thumb[data-product="${product.image}"] img`,
			);
		if (
			source &&
			(!(source instanceof HTMLImageElement) || source.naturalWidth) &&
			!window.matchMedia(reduceMotion).matches
		) {
			const origin =
				hero && product.kind !== "brownie"
					? artworkBounds(hero)
					: artworkBounds(source, Boolean(hero));
			pending.current.push({
				product,
				vegan,
				source,
				origin,
				newLine: index < 0,
			});
		}
		setPage(
			Math.floor((index < 0 ? items.length : index) / ticketPlaces.length),
		);
		addItem(product.name, vegan);
	}

	useLayoutEffect(() => {
		const flights = running.current;
		const preference = window.matchMedia(reduceMotion);
		function cancel() {
			for (const flight of flights.keys()) flight.cancel();
		}
		window.addEventListener("resize", cancel);
		preference.addEventListener("change", cancel);
		return () => {
			window.removeEventListener("resize", cancel);
			preference.removeEventListener("change", cancel);
			cancel();
		};
	}, []);

	// Only fly after React has committed the target slot, including a fifth
	// flavour that opens a new page of the ticket.
	useLayoutEffect(() => {
		for (const [flight, slot] of running.current) {
			if (!slot.isConnected) flight.cancel();
		}
		for (const addition of pending.current.splice(0)) {
			const destination = rootRef.current.querySelector(
				`.treat-ticket-cell[data-product="${addition.product.image}"][data-vegan="${addition.vegan}"] .treat-ticket-well img`,
			);
			if (destination) flyToSlot(addition, destination, running.current);
		}
	});

	function changePage(next) {
		for (const flight of running.current.keys()) flight.cancel();
		setPage(next);
	}
	return { page, changePage, addTreat };
}
