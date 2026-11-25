import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import QuotePrice from "../components/QuotePrice";
import StandingChef from "../components/StandingChef";
import { useCart } from "../context/CartContext";
import { getCookieImageSrc } from "../lib/cookieImages";
import { COOKIES } from "../lib/cookies";
import { drawCookieDisc } from "../lib/drawCookieDisc";
import { formatEuro, getFlavorPrice } from "../lib/pricing";
import clips from "../lib/rollingCookieClips.json";
import {
	advanceCookieRoll,
	cookieDisc,
	rollingAngle,
	stopForFlavour,
} from "../lib/rollingPhysics.js";
import { buildWhatsAppOrderUrl } from "../lib/whatsapp";
import "./RollingHome.css";

const discs = Object.fromEntries(
	Object.entries(clips).map(([name, clip]) => [name, cookieDisc(clip)]),
);
const cookies = COOKIES.filter((cookie) => cookie.kind !== "brownie");
// A copy on either side lets native scrolling cross the first and last flavours.
const scrollStops = [-1, 0, 1].flatMap((lap) =>
	cookies.map((cookie) => `${lap}-${cookie.image}`),
);
const titles = {
	"sea-salt-chocolate-chip": ["Sea Salt", "Chocolate Chip"],
	"cardamom-pistachio": ["Cardamom", "& Pistachio"],
	"hazelnut-chocolate": ["Hazelnut", "+ Chocolate"],
	"chocolate-chip": ["Chocolate", "Chip"],
	"triple-chocolate": ["Triple", "Chocolate"],
	raisin: ["Raisin", "Cookie"],
};

function CookiePhoto({ cookie, onReady }) {
	const canvasRef = useRef(null);
	useEffect(() => {
		let disposed = false;
		const image = new Image();
		image.decoding = "async";
		image.onload = () => {
			if (disposed || !canvasRef.current) return;
			drawCookieDisc(
				canvasRef.current,
				image,
				clips[cookie.image],
				discs[cookie.image],
			);
			onReady?.(true);
		};
		image.onerror = () => onReady?.(true);
		image.src = getCookieImageSrc(cookie.name);
		return () => {
			disposed = true;
			image.onload = null;
			image.onerror = null;
		};
	}, [cookie, onReady]);
	return (
		<canvas
			ref={canvasRef}
			className="rolling-photo"
			width="1280"
			height="1280"
			role="img"
			aria-label={cookie.name}
		/>
	);
}

function BoxDialog({ dialogRef, onClose }) {
	const { items, itemCount, quote, addItem, removeItem } = useCart();
	return (
		<dialog
			ref={dialogRef}
			className="rolling-box"
			onClose={onClose}
			aria-labelledby="box-title"
		>
			<div className="rolling-box-heading">
				<div>
					<p className="rolling-eyebrow">A LITTLE BOX OF HAPPINESS</p>
					<h2 id="box-title">
						Your box <em>({itemCount})</em>
					</h2>
				</div>
				<button
					type="button"
					className="rolling-close"
					onClick={() => dialogRef.current.close()}
					aria-label="Close your box"
				>
					×
				</button>
			</div>
			{items.length ? (
				<>
					<ul className="rolling-box-items">
						{items.map((item) => (
							<li key={`${item.name}-${item.vegan}`}>
								<img
									src={getCookieImageSrc(item.name)}
									alt=""
									width="72"
									height="72"
								/>
								<div className="rolling-box-item-copy">
									<h3>{item.name}</h3>
									<p>
										{item.vegan ? "Vegan" : "Classic"} ·{" "}
										{formatEuro(getFlavorPrice(item.name))} each
									</p>
								</div>
								<div className="rolling-box-quantity">
									<button
										type="button"
										onClick={() => removeItem(item.name, item.vegan)}
										aria-label={`Remove one ${item.vegan ? "vegan " : ""}${item.name}`}
									>
										−
									</button>
									<span>{item.quantity}</span>
									<button
										type="button"
										onClick={() => addItem(item.name, item.vegan)}
										aria-label={`Add one ${item.vegan ? "vegan " : ""}${item.name}`}
									>
										+
									</button>
								</div>
							</li>
						))}
					</ul>
					<div className="rolling-box-total">
						<span>Your total</span>
						<QuotePrice quote={quote} tone="brown" totalClassName="text-2xl" />
					</div>
					<p className="rolling-box-note">
						{quote.saved > 0
							? `Your box saves you ${formatEuro(quote.saved)}. `
							: "Mix your favourite flavours. "}
						Delivery or pickup confirmed on WhatsApp.
					</p>
					<a
						className="rolling-primary rolling-checkout"
						href={buildWhatsAppOrderUrl(items)}
						target="_blank"
						rel="noopener noreferrer"
					>
						Order on WhatsApp <span aria-hidden="true">↗</span>
					</a>
				</>
			) : (
				<div className="rolling-box-empty">
					<p>Good things come in cookie boxes.</p>
					<p>Choose a flavour to start yours.</p>
					<button
						type="button"
						className="rolling-primary"
						onClick={() => dialogRef.current.close()}
					>
						Keep exploring
					</button>
				</div>
			)}
		</dialog>
	);
}

export default function RollingHome() {
	const rootRef = useRef(null);
	const activeRef = useRef(0);
	const navigateRef = useRef(null);
	const dialogRef = useRef(null);
	const [active, setActive] = useState(0);
	const [firstPhotoReady, setFirstPhotoReady] = useState(false);
	const [vegan, setVegan] = useState(false);
	const [notice, setNotice] = useState("");
	const { addItem, removeItem, getQuantity, itemCount } = useCart();
	const cookie = cookies[active];
	const quantity = getQuantity(cookie.name, vegan);

	useEffect(() => {
		const htmlOverflow = document.documentElement.style.overflow;
		const bodyOverflow = document.body.style.overflow;
		document.documentElement.style.overflow = "hidden";
		document.body.style.overflow = "hidden";
		window.scrollTo(0, 0);
		return () => {
			document.documentElement.style.overflow = htmlOverflow;
			document.body.style.overflow = bodyOverflow;
		};
	}, []);

	useLayoutEffect(() => {
		if (!firstPhotoReady) return;
		const scope = rootRef.current;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
		const motion = {
			position: cookies.length - (reduced.matches ? 0 : 0.36),
			velocity: 0,
		};
		const groups = gsap.utils.toArray(".rolling-cookie", scope);
		const photos = gsap.utils.toArray(".rolling-photo", scope);
		const stage = scope.querySelector(".rolling-stage");
		const firstStop = scope.querySelector(".rolling-stop");
		const x = groups.map((el) => gsap.quickSetter(el, "x", "px"));
		const opacity = groups.map((el) => gsap.quickSetter(el, "opacity"));
		const rotation = photos.map((el) =>
			gsap.quickSetter(el, "rotation", "deg"),
		);
		const visible = [];
		const wrapIndex = gsap.utils.wrap(0, cookies.length);
		const wrapOffset = gsap.utils.wrap(-cookies.length / 2, cookies.length / 2);
		let target = cookies.length;
		let destination = null;
		let scrolling = false;
		let idleTimer;
		let wheelTimer;
		let stepHeight;
		let ticking = false;
		let resting = reduced.matches;
		let distance;
		let radius;
		let visibleReach;

		function draw() {
			const value = reduced.matches
				? Math.round(motion.position)
				: motion.position;
			const index = wrapIndex(Math.round(value));
			const selected = destination === null ? index : wrapIndex(destination);
			if (activeRef.current !== selected) {
				activeRef.current = selected;
				setActive(selected);
			}
			for (let i = 0; i < groups.length; i++) {
				const offset = wrapOffset(i - value);
				const travel = offset * distance;
				const show = Math.abs(travel) < visibleReach;
				if (visible[i] !== show) {
					opacity[i](Number(show));
					visible[i] = show;
				}
				if (!show) continue;
				x[i](travel);
				rotation[i]((rollingAngle(travel, radius) * 180) / Math.PI);
			}
			stage.toggleAttribute("data-resting", resting || reduced.matches);
		}

		function readScroll() {
			return scope.scrollTop / stepHeight;
		}

		function measure() {
			const oldStep = stepHeight;
			stepHeight = firstStop.getBoundingClientRect().height;
			radius = groups[0].getBoundingClientRect().width / 2;
			const halfWidth = scope.getBoundingClientRect().width / 2;
			// Half a radius beyond either edge leaves a quarter of the cookie in view.
			distance = halfWidth + radius / 2;
			visibleReach = halfWidth + radius;
			if (oldStep !== stepHeight) {
				scope.scrollTo({ top: target * stepHeight, behavior: "instant" });
			}
			draw();
		}

		function stopTicker() {
			gsap.ticker.remove(tick);
			ticking = false;
		}

		function centreLoop() {
			const stop = Math.round(target);
			const shift = cookies.length + wrapIndex(stop) - stop;
			if (!shift) return;
			target += shift;
			motion.position += shift;
			scope.scrollTo({ top: target * stepHeight, behavior: "instant" });
		}

		function tick(_time, elapsedMs) {
			if (!reduced.matches) {
				advanceCookieRoll(motion, target, Math.min(elapsedMs, 64) / 1000);
				if (motion.position !== target || motion.velocity !== 0) {
					draw();
					return;
				}
			}
			motion.position = target;
			motion.velocity = 0;
			resting = !scrolling;
			stopTicker();
			if (resting) {
				destination = null;
				centreLoop();
			}
			draw();
		}

		function followScroll() {
			resting = false;
			if (reduced.matches) {
				tick(0, 0);
			} else if (!ticking) {
				ticking = true;
				gsap.ticker.add(tick);
			}
		}

		function scrollToStop(stop) {
			scope.scrollTo({
				top: stop * stepHeight,
				behavior: reduced.matches ? "instant" : "smooth",
			});
		}

		function scrollEnded() {
			if (scope.classList.contains("rolling-free-scroll")) return;
			clearTimeout(idleTimer);
			const stop = Math.round(readScroll());
			if (Math.abs(scope.scrollTop - stop * stepHeight) > 1) {
				scrollToStop(stop);
				return;
			}
			if (!scrolling && target === stop) return;
			scrolling = false;
			target = stop;
			followScroll();
		}

		function onScroll() {
			const actual = readScroll();
			if (actual === target) return;
			target = actual;
			scrolling = true;
			followScroll();
			if (!("onscrollend" in scope)) {
				clearTimeout(idleTimer);
				idleTimer = setTimeout(scrollEnded, 180);
			}
		}

		function endWheel() {
			clearTimeout(wheelTimer);
			scope.classList.remove("rolling-free-scroll");
		}

		function go(requested, direction) {
			if (dialogRef.current?.open) return;
			endWheel();
			const stop = direction
				? (destination ?? Math.round(readScroll())) + direction
				: stopForFlavour(requested, motion.position, cookies.length);
			destination =
				stop < 0
					? stop + cookies.length
					: stop >= scrollStops.length
						? stop - cookies.length
						: stop;
			// The scroll surface records the choice. The cookie supplies the motion.
			scope.scrollTo({ top: destination * stepHeight, behavior: "instant" });
			onScroll();
			draw();
		}

		function motionPreferenceChanged() {
			endWheel();
			scope.scrollTo({
				top: Math.round(readScroll()) * stepHeight,
				behavior: "instant",
			});
			scrollEnded();
		}

		measure();
		followScroll();
		navigateRef.current = go;

		// Some mice end a native gesture after every notch. Leave snapping off
		// throughout a burst, then settle the scroll surface once on release.
		const wheel = (event) => {
			if (
				event.ctrlKey ||
				dialogRef.current?.open ||
				(!event.deltaX && !event.deltaY)
			)
				return;
			clearTimeout(wheelTimer);
			scope.classList.add("rolling-free-scroll");
			if (destination !== null && ticking && !reduced.matches) {
				// Take over from the cookie on screen when a click is interrupted.
				scope.scrollTo({
					top: motion.position * stepHeight,
					behavior: "instant",
				});
			}
			destination = null;
			if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
				event.preventDefault();
				const unit =
					event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stepHeight : 1;
				scope.scrollBy({ top: event.deltaX * unit, behavior: "instant" });
			}
			wheelTimer = setTimeout(() => {
				const stop = Math.round(readScroll());
				endWheel();
				scrollToStop(stop);
				if (Math.abs(scope.scrollTop - stop * stepHeight) <= 1) scrollEnded();
			}, 145);
		};
		const keys = (event) => {
			if (
				dialogRef.current?.open ||
				event.target.closest("input, textarea, select, [contenteditable]")
			)
				return;
			const step = ["ArrowRight", "ArrowDown", "PageDown"].includes(event.key)
				? 1
				: ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)
					? -1
					: 0;
			if (step) {
				event.preventDefault();
				navigateRef.current?.(activeRef.current + step, step);
			}
		};
		scope.addEventListener("wheel", wheel, { passive: false });
		scope.addEventListener("scroll", onScroll, { passive: true });
		scope.addEventListener("scrollend", scrollEnded);
		window.addEventListener("keydown", keys);
		window.addEventListener("resize", measure);
		reduced.addEventListener("change", motionPreferenceChanged);
		return () => {
			scope.removeEventListener("wheel", wheel);
			scope.removeEventListener("scroll", onScroll);
			scope.removeEventListener("scrollend", scrollEnded);
			window.removeEventListener("keydown", keys);
			window.removeEventListener("resize", measure);
			reduced.removeEventListener("change", motionPreferenceChanged);
			clearTimeout(idleTimer);
			endWheel();
			stopTicker();
			navigateRef.current = null;
		};
	}, [firstPhotoReady]);

	const add = () => {
		addItem(cookie.name, vegan);
		setNotice(
			`${cookie.name}, ${vegan ? "vegan" : "classic"}, added to your box.`,
		);
	};
	return (
		<>
			<main id="main-content" className="rolling-home" ref={rootRef}>
				<div className="rolling-viewport">
					<div className="rolling-frame">
						<header className="rolling-header">
							<Logo compact />
							<nav aria-label="Main navigation">
								<Link to="/cookies">Explore cookies</Link>
								<Link className="rolling-story-link" to="/about">
									Our story
								</Link>
								<button
									type="button"
									onClick={() => dialogRef.current.showModal()}
									aria-haspopup="dialog"
								>
									Your box{" "}
									<span className="rolling-box-count">{itemCount}</span>
								</button>
							</nav>
						</header>
						<div className="rolling-stage">
							<div className="rolling-presenter">
								<StandingChef />
								<div className="flavour-bubble">
									<svg
										className="bubble-outline"
										viewBox="0 0 300 124"
										preserveAspectRatio="none"
										aria-hidden="true"
									>
										<path d="M203 104Q208 114 205 121Q216 112 221 100C267 94 296 75 296 54C296 25 232 3 151 3C69 3 4 25 4 55C4 86 70 107 150 107Q178 107 203 104Z" />
									</svg>
									<h1 aria-label={cookie.name}>
										<span>{titles[cookie.image][0]}</span>{" "}
										<em>{titles[cookie.image][1]}</em>
									</h1>
								</div>
							</div>
							<div className="rolling-ground" aria-hidden="true" />
							<div className="rolling-cookie-track" aria-hidden="true">
								{cookies.map((item) => (
									<div className="rolling-cookie" key={item.name}>
										<span className="rolling-cookie-shadow" />
										<CookiePhoto
											cookie={item}
											onReady={
												item === cookies[0] ? setFirstPhotoReady : undefined
											}
										/>
									</div>
								))}
							</div>
						</div>
						<footer className="rolling-controls">
							<div className="rolling-details">
								<div className="rolling-descriptions">
									{cookies.map((item) => (
										<p
											className="rolling-description"
											key={item.image}
											aria-hidden={item !== cookie}
										>
											{item.description}
										</p>
									))}
								</div>
								<fieldset className="rolling-variants">
									<legend className="sr-only">
										Choose a version of {cookie.name}
									</legend>
									<label>
										<input
											type="radio"
											name="cookie-version"
											checked={!vegan}
											onChange={() => setVegan(false)}
										/>
										Classic
									</label>
									<label>
										<input
											type="radio"
											name="cookie-version"
											checked={vegan}
											onChange={() => setVegan(true)}
										/>
										Vegan
									</label>
								</fieldset>
							</div>
							<nav className="rolling-flavours" aria-label="Choose a cookie">
								{cookies.map((item, i) => (
									<button
										type="button"
										key={item.name}
										className="rolling-thumb"
										onPointerEnter={(event) => {
											if (event.pointerType !== "mouse") return;
											const button = event.currentTarget;
											const bounds = button.getBoundingClientRect();
											button.style.setProperty(
												"--roll-sign",
												event.clientX > bounds.left + bounds.width / 2
													? "-1"
													: "1",
											);
										}}
										onClick={() => navigateRef.current?.(i)}
										aria-label={`Show ${item.name}`}
										aria-current={i === active ? "true" : undefined}
										title={item.name}
									>
										<img
											src={`/img/rolling/thumb-${item.image}.webp`}
											alt=""
											width="36"
											height="36"
											draggable={false}
										/>
									</button>
								))}
							</nav>
							<div className="rolling-buy">
								<div className="rolling-price">
									<strong>{formatEuro(getFlavorPrice(cookie.name))}</strong>
									<span>per cookie</span>
								</div>
								{quantity ? (
									<div className="rolling-quantity">
										<button
											type="button"
											onClick={() => removeItem(cookie.name, vegan)}
											aria-label={`Remove ${vegan ? "vegan " : ""}${cookie.name}`}
										>
											−
										</button>
										<span role="status">
											{quantity}
											<small>in your box</small>
										</span>
										<button
											type="button"
											onClick={add}
											aria-label={`Add ${vegan ? "vegan " : ""}${cookie.name}`}
										>
											+
										</button>
									</div>
								) : (
									<button
										type="button"
										className="rolling-primary rolling-add"
										onClick={add}
									>
										Add to box <span aria-hidden="true">+</span>
									</button>
								)}
							</div>
						</footer>
					</div>
					<div className="rolling-caption">
						<span>GOOD COOKIES. MADE WITH LOVE.</span>
						<Link to="/old">Previous homepage</Link>
					</div>
				</div>
				<div className="rolling-stops" aria-hidden="true">
					{scrollStops.map((id) => (
						<div className="rolling-stop" key={id} />
					))}
				</div>
			</main>
			<BoxDialog dialogRef={dialogRef} />
			<p className="sr-only" role="status">
				{notice}
			</p>
		</>
	);
}
