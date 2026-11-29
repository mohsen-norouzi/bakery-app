import { useLayoutEffect, useRef } from "react";
import { useCart } from "../context/CartContext";

const reduceMotion = "(prefers-reduced-motion: reduce)";

// Measure the artwork inside its box. The wide brownie sits at the bottom
// of the stage but is centred in both the picker and the ticket.
export function artworkBounds(
	element,
	bottomAligned = false,
	fallbackRatio = 1,
) {
	const box = element.getBoundingClientRect();
	const ratio = element.naturalWidth / element.naturalHeight || fallbackRatio;
	const width = Math.min(box.width, box.height * ratio);
	const height = width / ratio;
	return {
		x: box.left + box.width / 2,
		y: bottomAligned ? box.bottom - height / 2 : box.top + box.height / 2,
		width,
		height,
	};
}

// Rows slide when another flavour is added. Use their final positions for
// both scrolling the list and landing the flying treat.
function rowOffset(row, height) {
	return Array.prototype.indexOf.call(row.parentElement.children, row) * height;
}

function landingBounds(destination, fallbackRatio) {
	const end = artworkBounds(destination, false, fallbackRatio);
	const row = destination.closest("li");
	const list = row.parentElement;
	if (list.classList.contains("treat-ticket-rows")) {
		const rect = row.getBoundingClientRect();
		const restingTop =
			list.getBoundingClientRect().top + list.clientTop + rowOffset(row, rect.height) - list.scrollTop;
		end.y += restingTop - rect.top;
	}
	// A treat added during the ticket entrance lands after the ticket settles.
	const transform = getComputedStyle(destination.closest(".hero-order-box")).transform;
	if (transform !== "none") end.y -= new DOMMatrixReadOnly(transform).m42;
	return end;
}

function flyToSlot({ source, origin, newLine, fillsEmptyBox, addMarkOpacity }, destination, running) {
	const end = landingBounds(destination, origin.width / origin.height);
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
	const cell = destination.closest("[data-product]");
	const fillsPlaceholder = fillsEmptyBox || (newLine && cell.matches(".strip-treat"));
	if (fillsPlaceholder) {
		if (addMarkOpacity !== undefined) cell.style.setProperty("--arrival-mark-opacity", addMarkOpacity);
		cell.dataset.firstArrival = "flying";
	}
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
		if (fillsPlaceholder) cell.dataset.firstArrival = "landed";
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
	running.set(flight, { destination, x: end.x, y: end.y });
}

function rollingSource(scope, product) {
	const hero = scope.querySelector(
		`.rolling-stage[data-resting] .rolling-cookie[data-product="${product.image}"][data-featured="true"]`,
	);
	const source =
		hero?.querySelector(".rolling-photo") ??
		scope.querySelector(`.rolling-thumb[data-product="${product.image}"] img`);
	if (!source || (source instanceof HTMLImageElement && !source.naturalWidth))
		return null;
	const origin =
		hero && product.shape !== "slab"
			? artworkBounds(hero)
			: artworkBounds(source, Boolean(hero));
	return { source, origin };
}

function cancelMovedFlights(flights) {
	for (const [flight, { destination, x, y }] of flights) {
		const target = destination.isConnected && landingBounds(destination);
		if (!target || Math.abs(target.x - x) > 1 || Math.abs(target.y - y) > 1) {
			flight.cancel();
		}
	}
}

export function useTreatFlight(rootRef, getSource = rollingSource) {
	const { items, addItem } = useCart();
	const pending = useRef([]);
	const running = useRef(new Map());

	function addTreat(product, vegan = false, trigger) {
		const matchesSlot = (name, recipe) => name === product.name && recipe === vegan;
		const existing = items.some((item) => matchesSlot(item.name, item.vegan))
			|| pending.current.some((addition) => matchesSlot(addition.product.name, addition.vegan));
		const artwork = window.matchMedia(reduceMotion).matches
			? null
			: getSource(rootRef.current, product, trigger);
		const fillsEmptyBox = items.length === 0 && pending.current.length === 0;
		// The mobile landing slot inherits the plus exactly as it looked at the tap.
		const addWell = artwork && !existing && rootRef.current.querySelector(".strip-treat.treat-ticket-placeholder .treat-ticket-well");
		const addMarkOpacity = addWell ? getComputedStyle(addWell, "::after").opacity : undefined;
		pending.current.push({ ...artwork, product, vegan, newLine: !existing, fillsEmptyBox, addMarkOpacity });
		addItem(product.name, vegan);
	}

	useLayoutEffect(() => {
		const flights = running.current;
		const preference = window.matchMedia(reduceMotion);
		function cancel() {
			for (const flight of flights.keys()) flight.cancel();
		}
		window.addEventListener("resize", cancel);
		const onScroll = () => cancelMovedFlights(flights);
		window.addEventListener("scroll", onScroll, { passive: true, capture: true });
		preference.addEventListener("change", cancel);
		return () => {
			window.removeEventListener("resize", cancel);
			window.removeEventListener("scroll", onScroll, true);
			preference.removeEventListener("change", cancel);
			cancel();
		};
	}, []);

	// Reveal the destination inside the receipt without scrolling the cookie carousel.
	useLayoutEffect(() => {
		cancelMovedFlights(running.current);
		for (const addition of pending.current.splice(0)) {
			const product = `[data-product="${addition.product.image}"]`;
			const destination = rootRef.current.querySelector(
				`:is(.strip-treat, .treat-ticket-cell)${product}[data-vegan="${addition.vegan}"] .treat-ticket-well img`,
			);
			if (!destination) continue;
			const row = destination.closest("li");
			const list = row.parentElement;
			if (list.classList.contains("strip-items")) {
				const bounds = row.getBoundingClientRect();
				const viewport = list.getBoundingClientRect();
				// On a crowded tray, leave the next plus in view beside the landing cookie.
				const nextSlot = addition.newLine && list.querySelector(".treat-ticket-placeholder")?.closest("li");
				let right = bounds.right;
				if (nextSlot) {
					const paddedRight = nextSlot.getBoundingClientRect().right + parseFloat(getComputedStyle(list).paddingRight);
					right = Math.max(right, Math.min(paddedRight, bounds.left + viewport.width));
				}
				if (bounds.left < viewport.left) list.scrollLeft += bounds.left - viewport.left;
				else if (right > viewport.right) list.scrollLeft += right - viewport.right;
			} else {
				const height = row.getBoundingClientRect().height;
				const top = rowOffset(row, height);
				const bottom = top + height;
				if (top < list.scrollTop) list.scrollTop = top;
				else if (bottom > list.scrollTop + list.clientHeight)
					list.scrollTop = Math.min(top, bottom - list.clientHeight);
			}
			if (addition.source) flyToSlot(addition, destination, running.current);
		}
	});

	return { addTreat };
}
