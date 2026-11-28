import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import HeroOrderBox from "../components/HeroOrderBox";
import Logo from "../components/Logo";
import StandingChef from "../components/StandingChef";
import { useCart } from "../context/CartContext";
import { getCookieImageSrc } from "../lib/cookieImages";
import { COOKIES } from "../lib/cookies";
import { drawCookieDisc } from "../lib/drawCookieDisc";
import clips from "../lib/rollingCookieClips.json";
import {
	advanceCookieRoll,
	cookieDisc,
	rollingAngle,
	stopForFlavour,
} from "../lib/rollingPhysics.js";
import { useTreatFlight } from "../lib/useTreatFlight";
import "./RollingHome.css";

const discs = Object.fromEntries(
	Object.entries(clips).map(([name, clip]) => [name, cookieDisc(clip)]),
);
const cookies = [
	...COOKIES.filter((product) => product.kind !== "brownie"),
	...COOKIES.filter((product) => product.kind === "brownie"),
];
const wrapOffset = gsap.utils.wrap(-cookies.length / 2, cookies.length / 2);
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
	brownie: ["Fudgy", "Brownie"],
};

const greetings = {
	"sea-salt-chocolate-chip": ["See those flakes?", "That’s the sea salt."],
	"cardamom-pistachio": ["Pistachio person?", "Come meet this one."],
	"hazelnut-chocolate": ["Hear that crunch?", "Toasted hazelnuts."],
	"chocolate-chip": ["Fancy a classic?", "This is my go-to."],
	"triple-chocolate": ["Love chocolate?", "I went all in."],
	raisin: ["A raisin fan?", "Me too."],
	brownie: ["See that crackly top?", "Fudgy underneath."],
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

export default function RollingHome() {
	const rootRef = useRef(null);
	const activeRef = useRef(0);
	const navigateRef = useRef(null);
	const [active, setActive] = useState(0);
	const [preferVegan, setPreferVegan] = useState(false);
	const [firstPhotoReady, setFirstPhotoReady] = useState(false);
	const { itemCount } = useCart();
	const { page, changePage, addTreat } = useTreatFlight(rootRef);
	const cookie = cookies[active];
	const vegan = cookie.vegan !== false && preferVegan;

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
		const thumbs = gsap.utils.toArray(".rolling-thumb", scope);
		const stage = scope.querySelector(".rolling-stage");
		const firstStop = scope.querySelector(".rolling-stop");
		const x = groups.map((el) => gsap.quickSetter(el, "x", "px"));
		const opacity = groups.map((el) => gsap.quickSetter(el, "opacity"));
		const rotation = photos.map((el) =>
			gsap.quickSetter(el, "rotation", "deg"),
		);
		const visible = [];
		const wrapIndex = gsap.utils.wrap(0, cookies.length);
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
				thumbs[i].style.setProperty("--picker-offset", offset);
				const travel = offset * distance;
				const show = Math.abs(travel) < visibleReach;
				if (visible[i] !== show) {
					opacity[i](Number(show));
					groups[i].inert = !show;
					groups[i].toggleAttribute("data-in-view", show);
					visible[i] = show;
				}
				if (!show) continue;
				x[i](travel);
				if (cookies[i].kind !== "brownie")
					rotation[i]((rollingAngle(travel, radius) * 180) / Math.PI);
			}
			stage.toggleAttribute("data-resting", resting || reduced.matches);
		}

		function readScroll() {
			return scope.scrollTop / firstStop.getBoundingClientRect().height;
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
		const layoutObserver = new ResizeObserver(measure);
		layoutObserver.observe(stage);
		layoutObserver.observe(firstStop);
		followScroll();
		navigateRef.current = go;

		// Some mice end a native gesture after every notch. Leave snapping off
		// throughout a burst, then settle the scroll surface once on release.
		const wheel = (event) => {
			if (event.ctrlKey || (!event.deltaX && !event.deltaY)) return;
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
			if (event.target.closest("input, textarea, select, [contenteditable]"))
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
		reduced.addEventListener("change", motionPreferenceChanged);
		return () => {
			scope.removeEventListener("wheel", wheel);
			scope.removeEventListener("scroll", onScroll);
			scope.removeEventListener("scrollend", scrollEnded);
			window.removeEventListener("keydown", keys);
			layoutObserver.disconnect();
			reduced.removeEventListener("change", motionPreferenceChanged);
			clearTimeout(idleTimer);
			endWheel();
			stopTicker();
			navigateRef.current = null;
		};
	}, [firstPhotoReady]);

	return (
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
							<Link to="/order">
								Your box{" "}
								<span className="rolling-box-count">
									<span key={itemCount} className="ticket-text-in">
										{itemCount}
									</span>
								</span>
							</Link>
						</nav>
					</header>
					<div className="rolling-stage">
						<HeroOrderBox
							showCheckout
							featured={cookie}
							featuredVegan={vegan}
							page={page}
							changePage={changePage}
							addTreat={addTreat}
						/>
						<div className="rolling-recipe" data-kind={cookie.kind}>
							<h1 key={cookie.image}>
								{titles[cookie.image][0]} <em>{titles[cookie.image][1]}</em>
							</h1>
							{cookie.vegan !== false ? (
								<fieldset className="rolling-recipe-options" aria-label="Recipe">
									{["Classic", "Vegan"].map((recipe) => (
										<label key={recipe}>
											<input
												type="radio"
												name="featured-recipe"
												value={recipe}
												checked={vegan === (recipe === "Vegan")}
												onChange={() => setPreferVegan(recipe === "Vegan")}
											/>
											{recipe}
										</label>
									))}
								</fieldset>
							) : (
								<p className="rolling-recipe-only">Classic</p>
							)}
							<button
								type="button"
								className="rolling-add-hint"
								onClick={() => addTreat(cookie, vegan)}
								aria-label={`Add one ${vegan ? "vegan" : "classic"} ${cookie.name}`}
							>
								<span className="hint-click">Click</span><span className="hint-tap">Tap</span>
								{" the "}{cookie.kind === "brownie" ? "brownie" : "cookie"} to add one
								<span aria-hidden="true"> ↓</span>
							</button>
						</div>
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
								<p key={cookie.name}>
									<span>{greetings[cookie.image][0]}</span>{" "}
									<em>{greetings[cookie.image][1]}</em>
								</p>
							</div>
						</div>
						<div className="rolling-ground" aria-hidden="true" />
						<div className="rolling-cookie-track">
							{cookies.map((item, i) => (
								<button
									type="button"
									className="rolling-cookie"
									key={item.name}
									data-product={item.image}
									data-featured={item === cookie}
									aria-label={
										item === cookie
											? `Add ${vegan ? "vegan" : "classic"} ${item.name} to your treat box`
											: `Bring ${item.name} to the centre`
									}
									onClick={(event) => {
										if (
											item === cookie &&
											event.currentTarget.closest(
												".rolling-stage[data-resting]",
											)
										) {
											addTreat(item, vegan);
										} else {
											navigateRef.current?.(i);
										}
									}}
								>
									<span className="rolling-cookie-shadow" />
									{item.kind === "brownie" ? (
										<img
											className="rolling-photo rolling-brownie-photo"
											src="/img/rolling/brownie-cutout.webp"
											alt=""
											draggable="false"
										/>
									) : (
										<CookiePhoto
											cookie={item}
											onReady={
												item === cookies[0] ? setFirstPhotoReady : undefined
											}
										/>
									)}
								</button>
							))}
						</div>
					</div>
					<footer className="rolling-controls">
						<nav
							className="rolling-flavours"
							aria-label="Choose a treat"
							style={{ "--picker-count": cookies.length }}
						>
							{cookies.map((item, i) => (
								<button
									type="button"
									key={item.name}
									className="rolling-thumb"
									data-product={item.image}
									style={{ "--picker-offset": wrapOffset(i) }}
									onClick={() => navigateRef.current?.(i)}
									aria-label={`Show ${item.name}`}
									aria-current={i === active ? "true" : undefined}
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
					</footer>
				</div>
			</div>
			<div className="rolling-stops" aria-hidden="true">
				{scrollStops.map((id) => (
					<div className="rolling-stop" key={id} />
				))}
			</div>
		</main>
	);
}
