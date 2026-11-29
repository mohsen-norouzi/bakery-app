import { gsap } from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { HomeOrderBox } from "../components/HeroOrderBox";
import IcingSnow from "../components/IcingSnow";
import Logo from "../components/Logo";
import BakerConversation, { useBakerConversation } from "../components/BakerConversation";
import { ACTIVE_COLLECTION, COOKIES } from "../lib/cookies";
import { getCookieThumbnail, getRollingPhoto } from "../lib/cookieImages";
import {
	advanceCookieRoll,
	rollingAngle,
	stopForFlavour,
} from "../lib/rollingPhysics.js";
import { useTreatFlight } from "../lib/useTreatFlight";
import "./RollingHome.css";
import "./RollingHome.christmas.css";

const homeTheme = import.meta.env.VITE_HOME_THEME ?? "christmas";

const holidayMenu = ACTIVE_COLLECTION === "christmas";
const openingFlavour = holidayMenu ? "red-velvet" : "sea-salt-chocolate-chip";
const shelfOrder = holidayMenu
	? ["brownie", "raisin", "sea-salt-chocolate-chip", "brownie-cookie", "red-velvet", "triple-chocolate"]
	: ["brownie", "triple-chocolate", "raisin"];
const cookies = [
	...shelfOrder.map((image) => COOKIES.find((product) => product.image === image)).filter(Boolean),
	...COOKIES.filter((product) => !shelfOrder.includes(product.image)),
];
const openingIndex = cookies.findIndex((product) => product.image === openingFlavour);
const openingStop = cookies.length + openingIndex;
const wrapOffset = gsap.utils.wrap(-cookies.length / 2, cookies.length / 2);
// An even shelf has one extra treat on the left of the centred selection.
const pickerBias = cookies.length % 2 === 0 ? 0.5 : 0;
const wrapPickerOffset = gsap.utils.wrap(-cookies.length / 2 - pickerBias, cookies.length / 2 - pickerBias);
// A copy on either side lets native scrolling cross the first and last flavours.
const scrollStops = [-1, 0, 1].flatMap((lap) =>
	cookies.map((cookie) => `${lap}-${cookie.image}`),
);
function isOpeningNeighbour(index) {
	return Math.abs(wrapOffset(index - openingIndex)) <= 1;
}

const titles = {
	"sea-salt-chocolate-chip": ["Sea Salt", "Chocolate Chip"],
	"cardamom-pistachio": ["Cardamom", "& Pistachio"],
	"hazelnut-chocolate": ["Hazelnut", "+ Chocolate"],
	"chocolate-chip": ["Chocolate", "Chip"],
	"triple-chocolate": ["Triple", "Chocolate"],
	raisin: ["Raisin", "Cookie"],
	brownie: ["Fudgy", "Brownie"],
	"brownie-cookie": ["Brownie", "Cookie"],
	"red-velvet": ["Red", "Velvet"],
	ginger: ["Ginger", "Cookie"],
};

export default function RollingHome() {
	const rootRef = useRef(null);
	const featuredButton = useRef(null);
	const activeRef = useRef(openingIndex);
	const navigateRef = useRef(null);
	const [active, setActive] = useState(openingIndex);
	const [preferVegan, setPreferVegan] = useState(false);
	const [settledTreat, setSettledTreat] = useState(null);
	const [hasBrowsed, setHasBrowsed] = useState(false);
	const [pickCue, setPickCue] = useState(0);
	const { message, showAddHint } = useBakerConversation(settledTreat, hasBrowsed);
	const { addTreat } = useTreatFlight(rootRef);
	const cookie = cookies[active];
	const vegan = cookie.vegan !== false && preferVegan;

	useLayoutEffect(() => {
		const selected = rootRef.current.querySelector('.rolling-thumb[aria-current="true"]');
		const strip = selected.parentElement;
		if (window.innerWidth >= 800 || strip.scrollWidth <= strip.clientWidth) return;
		const left = selected.getBoundingClientRect().left - strip.getBoundingClientRect().left;
		strip.scrollBy({
			left: left + (selected.offsetWidth - strip.clientWidth) / 2,
			behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
		});
	}, [active]);

	function pointToCookie() {
		setPickCue((cue) => cue + 1);
	}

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
		const scope = rootRef.current;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
		const motion = {
			position: openingStop,
			velocity: 0,
		};
		const groups = gsap.utils.toArray(".rolling-cookie", scope);
		const photos = gsap.utils.toArray(".rolling-photo", scope);
		const thumbs = gsap.utils.toArray(".rolling-thumb", scope);
		const stage = scope.querySelector(".rolling-stage");
		const track = stage.querySelector(".rolling-cookie-track");
		const firstStop = scope.querySelector(".rolling-stop");
		const x = groups.map((el) => gsap.quickSetter(el, "x", "px"));
		const opacity = groups.map((el) => gsap.quickSetter(el, "opacity"));
		const rotation = photos.map((el) =>
			gsap.quickSetter(el, "rotation", "deg"),
		);
		const visible = [];
		const wrapIndex = gsap.utils.wrap(0, cookies.length);
		let target = openingStop;
		let destination = null;
		let scrolling = false;
		let idleTimer;
		let wheelTimer;
		let stepHeight;
		let ticking = false;
		let resting = false;
		let lastSettledTreat = null;
		let leftReach;
		let rightReach;
		let peek;
		let radius;
		let opening = true;
		let entranceTimer;
		let disposed = false;

		function draw() {
			const value = reduced.matches
				? Math.round(motion.position)
				: motion.position;
			const index = wrapIndex(Math.round(value));
			const selected = destination === null ? index : wrapIndex(destination);
			if (activeRef.current !== selected) {
				activeRef.current = selected;
				setActive(selected);
				setHasBrowsed(true);
			}
			for (let i = 0; i < groups.length; i++) {
				const offset = wrapOffset(i - value);
				thumbs[i].style.setProperty("--picker-offset", wrapPickerOffset(i - value));
				const reach = offset < 0 ? leftReach : rightReach;
				const travel = offset * (reach - peek);
				const show = Math.abs(travel) < reach;
				if (visible[i] !== show) {
					opacity[i](Number(show));
					groups[i].inert = !show;
					groups[i].toggleAttribute("data-in-view", show);
					visible[i] = show;
				}
				if (!show) continue;
				x[i](travel);
				if (cookies[i].shape !== "slab")
					rotation[i]((rollingAngle(travel, radius) * 180) / Math.PI);
			}
			stage.toggleAttribute("data-resting", !opening && (resting || reduced.matches));
			const nextSettledTreat = !opening && resting ? cookies[index] : null;
			if (nextSettledTreat !== lastSettledTreat) {
				lastSettledTreat = nextSettledTreat;
				setSettledTreat(nextSettledTreat);
			}
		}

		function readScroll() {
			return scope.scrollTop / firstStop.getBoundingClientRect().height;
		}

		function measure() {
			const oldStep = stepHeight;
			stepHeight = firstStop.getBoundingClientRect().height;
			radius = groups[0].getBoundingClientRect().width / 2;
			const halfWidth = scope.getBoundingClientRect().width / 2;
			// On phones the featured cookie sits left of centre to leave room for Bavo.
			const phone = window.matchMedia("(max-width: 600px)").matches;
			const centre = phone ? stage.getBoundingClientRect().left + groups[0].offsetLeft + radius : halfWidth;
			leftReach = centre + radius;
			rightReach = halfWidth * 2 - centre + radius;
			peek = phone ? 12 : radius / 2;
			if (opening) {
				// Even the right-hand neighbour starts completely beyond the left edge.
				const startX = -(leftReach + rightReach - peek + 2);
				track.style.setProperty("--arrival-x", `${startX}px`);
				track.style.setProperty("--arrival-turn", `${rollingAngle(startX, Math.max(1, radius))}rad`);
			}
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
			if (opening) return;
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

		function finishEntrance() {
			opening = false;
			scope.dataset.entrance = "ready";
			if (motion.position === target) tick(0, 0);
			else followScroll();
		}

		function startEntrance() {
			if (reduced.matches) finishEntrance();
			else scope.dataset.entrance = "rolling";
		}

		function entranceEnded(event) {
			if (event.target === track && event.animationName === "rolling-track-arrival") {
				finishEntrance();
			}
		}

		function motionPreferenceChanged() {
			if (reduced.matches && scope.dataset.entrance === "rolling") finishEntrance();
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
		track.addEventListener("animationend", entranceEnded);
		// Prepare the featured cookie and both peeking neighbours before revealing the track.
		Promise.allSettled(photos.filter((_, i) => isOpeningNeighbour(i)).map((photo) => photo.decode()))
			.then(() => {
				if (disposed) return;
				if (reduced.matches) finishEntrance();
				else entranceTimer = setTimeout(startEntrance, 320);
			});
		navigateRef.current = go;

		// Some mice end a native gesture after every notch. Leave snapping off
		// throughout a burst, then settle the scroll surface once on release.
		const wheel = (event) => {
			const strip = event.target.closest(".rolling-flavours");
			if (strip && window.innerWidth < 800 && strip.scrollWidth > strip.clientWidth && Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
			if (event.target.closest(".treat-ticket-rows, .strip-items")) return;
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
			if (event.target.closest(".hero-order-box, input, textarea, select, [contenteditable]"))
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
			disposed = true;
			clearTimeout(entranceTimer);
			track.removeEventListener("animationend", entranceEnded);
			delete scope.dataset.entrance;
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
	}, []);

	return (
		<main id="main-content" className="rolling-home" data-theme={homeTheme} ref={rootRef}>
			<div className="rolling-viewport">
				<div className="rolling-frame">
					<header className="rolling-header">
						<Logo compact />
						<nav aria-label="Main navigation">
							<Link to="/cookies">Explore cookies</Link>
							<Link to="/about">Our story</Link>
						</nav>
					</header>
					<div className="rolling-stage">
						{homeTheme === "christmas" && <IcingSnow />}
						<HomeOrderBox
							showCheckout
							onPickHint={pointToCookie}
							onPickMore={() => {
								featuredButton.current?.focus({ preventScroll: true });
								pointToCookie();
							}}
							featured={cookie}
							featuredVegan={vegan}
							addTreat={addTreat}
						/>
						<div className="rolling-recipe" data-shape={cookie.shape}>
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
						</div>
						<div className="rolling-browse" role="group" aria-label="Browse treats">
							<button type="button" aria-label="Previous treat" onClick={() => navigateRef.current?.(active - 1, -1)}>
								<span aria-hidden="true">‹</span> Prev
							</button>
							<button type="button" aria-label="Next treat" onClick={() => navigateRef.current?.(active + 1, 1)}>
								Next <span aria-hidden="true">›</span>
							</button>
						</div>
						<BakerConversation message={message} christmas={homeTheme === "christmas"} />
						<div className="rolling-ground" aria-hidden="true" />
						<div className="rolling-cookie-track">
							{cookies.map((item, i) => (
								<button
									type="button"
									className="rolling-cookie"
									key={item.name}
									ref={item === cookie ? featuredButton : null}
									onBlur={() => setPickCue(0)}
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
											setPickCue(0);
											addTreat(item, vegan);
										} else {
											navigateRef.current?.(i);
										}
									}}
								>
									<span className="rolling-cookie-shadow" />
									<img
										className={item.shape === "slab" ? "rolling-photo rolling-brownie-photo" : "rolling-photo"}
										src={getRollingPhoto(item)}
										alt=""
										decoding="async"
										fetchPriority={isOpeningNeighbour(i) ? "high" : "low"}
										draggable={false}
									/>
									{(showAddHint || pickCue > 0) && item === settledTreat && item === cookie && (
										<span className="rolling-add-hint" data-guided={pickCue > 0 || undefined} aria-hidden="true">
											<span>click me</span>
											<svg key={pickCue} viewBox="0 0 52 35" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
												<path d="M47 3C46 16 31 29 5 28m8-7-9 7 11 4" />
											</svg>
										</span>
									)}
								</button>
							))}
						</div>
					</div>
					<footer className="rolling-controls">
						<nav
							className="rolling-flavours"
							aria-label="Choose a treat"
							style={{ "--picker-count": cookies.length, "--picker-bias": pickerBias }}
						>
							{cookies.map((item, i) => (
								<button
									type="button"
									key={item.name}
									className="rolling-thumb"
									data-product={item.image}
									title={item.name}
									style={{
										"--picker-offset": wrapPickerOffset(i - openingIndex),
										"--thumb-photo": `url("${getCookieThumbnail(item)}")`,
									}}
									onClick={() => navigateRef.current?.(i)}
									aria-label={`Show ${item.name}`}
									aria-current={i === active ? "true" : undefined}
								>
									<img
										src={getCookieThumbnail(item)}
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
