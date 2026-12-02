import { useEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { MIN_ORDER_TREATS } from "../lib/pricing";
import StandingChef from "./StandingChef";

const greetings = {
	"sea-salt-chocolate-chip": ["See those flakes?", "That’s the sea salt."],
	"cardamom-pistachio": ["Pistachio person?", "Come meet this one."],
	"hazelnut-chocolate": ["Hear that crunch?", "Toasted hazelnuts."],
	"chocolate-chip": ["Fancy a classic?", "This is my go-to."],
	"triple-chocolate": ["Love chocolate?", "I went all in."],
	raisin: ["A raisin fan?", "Me too."],
	brownie: ["See that crackly top?", "Fudgy underneath."],
};

const welcome = {
	id: "hello",
	lines: ["Hi, I’m Bavo!", "Welcome to my bakery."],
};
const invitations = [
	["You pick a treat.", "I’ll pack it up."],
	["See a favourite?", "I’ll tuck it in."],
	["I’d have this one", "with a cup of tea."],
];
const firstPick = {
	id: "first-pick",
	lines: ["Good choice!", "I’ll tuck it in your box."],
	mark: "♥",
};
const boxReady = {
	id: "box-ready",
	lines: ["Lovely little box!", "Ready when you are."],
	mark: "!",
};

export function useBakerConversation(treat, hasBrowsed) {
	const { itemCount } = useCart();
	const [message, setMessage] = useState(null);
	const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
	const visit = useRef({
		line: null,
		readMs: 0,
		thanked: itemCount > 0,
		readyMentioned: itemCount >= MIN_ORDER_TREATS,
	});

	useEffect(() => {
		const onVisibility = () => setVisible(!document.hidden);
		document.addEventListener("visibilitychange", onVisibility);
		return () => document.removeEventListener("visibilitychange", onVisibility);
	}, []);

	const outdatedBrowseHint = message?.id === "browse-hint" && hasBrowsed;
	const outdatedOrderLine =
		(message === firstPick && itemCount === 0) ||
		(message === boxReady && itemCount < MIN_ORDER_TREATS);

	useEffect(() => {
		const history = visit.current;
		if (!treat || !visible) return;
		if (history.line !== message) {
			history.line = message;
			history.readMs = 0;
		}
		const started = performance.now();

		// One opening exchange, then speak only about the settled flavour or an order milestone.
		let next;
		let readingTime = 0;
		if (!message) {
			next = welcome;
		} else if (message === welcome) {
			next = {
				id: "add-hint",
				lines: invitations[Math.floor(Math.random() * invitations.length)],
			};
			readingTime = 3800;
		} else if (message.id === "add-hint" && !hasBrowsed) {
			const sideways = window.matchMedia("(width < 800px), (pointer: coarse)").matches;
			next = {
				id: "browse-hint",
				lines: [
					"I’ve got more!",
					sideways ? "Swipe left for a peek." : "Scroll for a peek.",
				],
			};
			readingTime = 4500;
		} else if (itemCount >= MIN_ORDER_TREATS && !history.readyMentioned) {
			next = boxReady;
			readingTime = 3200;
		} else if (itemCount > 0 && !history.thanked) {
			next = firstPick;
			readingTime = 3000;
		} else if (message.id !== treat.image) {
			next = { id: treat.image, flavour: true, lines: treat.bakerLine ?? greetings[treat.image] };
			readingTime =
				message.flavour || outdatedOrderLine || outdatedBrowseHint ? 0 : 5200;
		}

		let timer;
		if (next) {
			timer = window.setTimeout(() => {
				if (document.hidden) return;
				if (next === firstPick || next === boxReady) history.thanked = true;
				if (next === boxReady) history.readyMentioned = true;
				setMessage(next);
			}, Math.max(220, readingTime - history.readMs));
		}
		return () => {
			window.clearTimeout(timer);
			history.readMs += performance.now() - started;
		};
	}, [
		treat,
		visible,
		itemCount,
		message,
		hasBrowsed,
		outdatedBrowseHint,
		outdatedOrderLine,
	]);

	const relevant =
		message &&
		!outdatedBrowseHint &&
		!outdatedOrderLine &&
		(!message.flavour || !treat || message.id === treat.image);
	return {
		message: relevant ? message : null,
		showAddHint: Boolean(message && message !== welcome),
	};
}

export default function BakerConversation({ message, christmas }) {
	return (
		<div className="rolling-presenter">
			<StandingChef speech={message?.id} christmas={christmas} />
			{message?.mark && (
				<span key={message.id} className="chef-reaction" aria-hidden="true">
					{message.mark}
				</span>
			)}
			<div className="flavour-bubble" data-speaking={Boolean(message)}>
				<svg
					className="bubble-outline"
					viewBox="0 0 300 124"
					preserveAspectRatio="none"
					aria-hidden="true"
				>
					<path d="M203 104Q208 114 205 121Q216 112 221 100C267 94 296 75 296 54C296 25 232 3 151 3C69 3 4 25 4 55C4 86 70 107 150 107Q178 107 203 104Z" />
				</svg>
				<div className="chef-dialogue" aria-live="polite" aria-atomic="true">
					{message && (
						<p key={message.id}>
							<span>{message.lines[0]}</span> <em>{message.lines[1]}</em>
						</p>
					)}
				</div>
			</div>
		</div>
	);
}
