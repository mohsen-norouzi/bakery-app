import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCart } from "../context/CartContext";
import { ALL_PRODUCTS } from "../lib/cookies";
import { getCookieThumbnail } from "../lib/cookieImages";
import { formatEuro, MIN_ORDER_TREATS } from "../lib/pricing";

const displayNames = {
	"sea-salt-chocolate-chip": "Sea salt",
	"cardamom-pistachio": "Pistachio",
	"hazelnut-chocolate": "Hazelnut",
	"chocolate-chip": "Choc chip",
	"triple-chocolate": "Triple choc",
	raisin: "Raisin",
	brownie: "Brownie",
	"brownie-cookie": "Brownie cookie",
	"red-velvet": "Red velvet",
	ginger: "Ginger",
};
const products = new Map(ALL_PRODUCTS.map((product) => [product.name, product]));

function RollingTicketText({ value, text = String(value), delay = 0, children = text }) {
	const [{ from, to }, setRoll] = useState(() => ({ from: null, to: { value, text, content: children } }));
	const outgoing = useRef(null);
	const incoming = useRef(null);

	// Finish the visible roll before picking up the latest value from a burst of clicks.
	useLayoutEffect(() => {
		if (!from && to.text !== text) setRoll({ from: to, to: { value, text, content: children } });
	}, [from, to, value, text, children]);

	useLayoutEffect(() => {
		if (!from) return;
		const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
		const finish = () => setRoll({ from: null, to });
		if (preference.matches) {
			finish();
			return;
		}
		const direction = to.value >= from.value ? 1 : -1;
		const options = {
			duration: 320,
			delay,
			easing: "cubic-bezier(.22,1,.36,1)",
			fill: "both",
		};
		const rollOut = [
			{ opacity: 1, transform: "translateY(0)" },
			{ opacity: 0, transform: `translateY(${direction * -85}%)` },
		];
		const rollIn = [
			{ opacity: 0, transform: `translateY(${direction * 85}%)` },
			{ opacity: 1, transform: "translateY(0)" },
		];
		const oldAmount = outgoing.current.querySelector("strong") ?? outgoing.current;
		const newAmount = incoming.current.querySelector("strong") ?? incoming.current;
		const exit = oldAmount.animate(rollOut, options);
		const enter = newAmount.animate(rollIn, options);
		const originalPriceTiming = { ...options, delay: delay + 60 };
		const originalExit = outgoing.current.querySelector("del")?.animate(rollOut, originalPriceTiming);
		const originalEnter = incoming.current.querySelector("del")?.animate(rollIn, originalPriceTiming);
		const last = originalEnter ?? originalExit ?? enter;
		last.onfinish = finish;
		preference.addEventListener("change", finish);
		return () => {
			last.onfinish = null;
			exit.cancel();
			enter.cancel();
			originalExit?.cancel();
			originalEnter?.cancel();
			preference.removeEventListener("change", finish);
		};
	}, [from, to, delay]);

	return (
		<span className="ticket-number">
			<span className="sr-only">{text}</span>
			<span ref={outgoing} className="ticket-number-out" aria-hidden="true">{from?.content}</span>
			<span ref={incoming} className="ticket-number-in" aria-hidden="true">
				{to.content}
			</span>
		</span>
	);
}

function ReceiptCheckout({ count, url, onPickMore, onPickHint }) {
	if (count === 0) return null;
	const ready = count >= MIN_ORDER_TREATS;
	const label = ready ? "Checkout" : `Pick ${MIN_ORDER_TREATS - count} more`;
	return (
		<span className="ticket-action">
			<span className="ticket-action-face" data-ready={ready} aria-hidden="true">
				<RollingTicketText value={count} text={label} />
				<span>→</span>
			</span>
			{ready ? (
				<a
					className="ticket-checkout"
					href={url}
					aria-label={label}
					target="_blank"
					rel="noopener noreferrer"
					title="Open your order in WhatsApp"
				/>
			) : (
				<button
					type="button"
					className="ticket-checkout"
					aria-label={label}
					onPointerEnter={(event) => {
						if (event.pointerType !== "touch") onPickHint();
					}}
					onFocus={(event) => {
						if (event.currentTarget.matches(":focus-visible")) onPickHint();
					}}
					onClick={onPickMore}
				/>
			)}
		</span>
	);
}

const phoneWidth = "(max-width: 600px)";
function subscribeToPhoneWidth(notify) {
	const query = window.matchMedia(phoneWidth);
	query.addEventListener("change", notify);
	return () => query.removeEventListener("change", notify);
}
const isPhoneWidth = () => window.matchMedia(phoneWidth).matches;

export function HomeOrderBox(props) {
	const mobile = useSyncExternalStore(subscribeToPhoneWidth, isPhoneWidth, () => false);
	return mobile ? <MobileOrderBox {...props} /> : <HeroOrderBox {...props} />;
}

function MobileOrderBox(props) {
	const { items, itemCount, quote, checkoutUrl } = useCart();
	const [expanded, setExpanded] = useState(false);
	const [capacity, setCapacity] = useState(1);
	const stripRef = useRef(null);
	const toggle = useRef(null);
	const wasExpanded = useRef(false);
	useLayoutEffect(() => {
		if (expanded) return;
		const strip = stripRef.current;
		const stage = strip.closest(".rolling-stage");
		const recipe = stage.querySelector(".rolling-recipe");
		const list = strip.querySelector(".strip-items");
		function fitStrip() {
			// Use the resting layout so the entrance animation cannot change the decision.
			const gap = recipe.offsetTop - strip.offsetTop - strip.offsetHeight;
			const css = getComputedStyle(strip);
			const required = parseFloat(css.getPropertyValue("--shelf-drop"))
				+ parseFloat(css.getPropertyValue("--shelf-height")) + 16;
			strip.toggleAttribute("data-hanging", gap >= required);
			const spacing = parseFloat(getComputedStyle(list).columnGap);
			const slot = list.querySelector(".strip-treat").offsetWidth;
			setCapacity(Math.max(1, Math.floor((list.clientWidth + spacing) / (slot + spacing))));
		}
		fitStrip();
		const observer = new ResizeObserver(fitStrip);
		for (const element of [stage, recipe, strip, list]) observer.observe(element);
		return () => observer.disconnect();
	}, [expanded, props.featured]);
	useLayoutEffect(() => {
		if (expanded || wasExpanded.current) toggle.current?.focus({ preventScroll: true });
		wasExpanded.current = expanded;
	}, [expanded]);
	useEffect(() => {
		if (!expanded) return;
		function escape(event) {
			if (event.key === "Escape") setExpanded(false);
		}
		window.addEventListener("keydown", escape);
		return () => window.removeEventListener("keydown", escape);
	}, [expanded]);
	if (expanded) {
		return (
			<HeroOrderBox
				{...props}
				toggleRef={toggle}
				onCollapse={() => setExpanded(false)}
				onPickMore={() => {
					wasExpanded.current = false;
					setExpanded(false);
					props.onPickMore();
				}}
			/>
		);
	}
	const quantities = new Map();
	for (const { name, quantity } of items) {
		quantities.set(name, (quantities.get(name) ?? 0) + quantity);
	}
	return (
		<aside ref={stripRef} className="hero-order-box mobile-order-strip" aria-label="Your treat box">
			<div className="strip-awning" aria-hidden="true" />
			<div className="strip-line">
				<ul className="strip-items" aria-label="Treats in your box" style={{ "--strip-capacity": capacity }}>
					{Array.from(quantities, ([name, quantity]) => {
						const product = products.get(name);
						return (
							<li key={product.image}>
								<button type="button" className="strip-treat" data-product={product.image}
									aria-label={`Review ${name}, quantity ${quantity}`} onClick={() => setExpanded(true)}>
									<span className="treat-ticket-well"><img src={getCookieThumbnail(product)} alt="" /></span>
									<span className="strip-quantity" aria-hidden="true"><RollingTicketText value={quantity} /></span>
								</button>
							</li>
						);
					})}
					{Array.from({ length: Math.max(0, capacity - quantities.size) }, (_, index) => {
						if (index === 0 && !quantities.has(props.featured.name)) {
							return (
								<li key="add-featured">
									<button type="button" className="strip-treat treat-ticket-placeholder"
										aria-label={`${itemCount ? "Add" : "Add your first treat:"} ${props.featured.name}, ${props.featuredVegan ? "Vegan" : "Classic"}`}
										onClick={() => props.addTreat(props.featured, props.featuredVegan)}>
										<span className="treat-ticket-well" aria-hidden="true">+</span>
									</button>
								</li>
							);
						}
						return (
							<li key={`empty-${index}`} aria-hidden="true">
								<span className="strip-treat strip-vacancy"><span className="treat-ticket-well" /></span>
							</li>
						);
					})}
				</ul>
				<div className="strip-footer">
					{itemCount === 0 && <span className="strip-total-label">Total</span>}
					<ReceiptCheckout count={itemCount} url={checkoutUrl} onPickMore={props.onPickMore} onPickHint={props.onPickHint} />
					<button ref={toggle} type="button" className="strip-total" aria-expanded={false}
						aria-label={`Review your treat box, ${itemCount} ${itemCount === 1 ? "treat" : "treats"}, ${formatEuro(quote.total)}`}
						onClick={() => setExpanded(true)}>
						<TicketPrices quote={quote} />
					</button>
				</div>
			</div>
		</aside>
	);
}

function TicketPrices({ quote }) {
	const total = formatEuro(quote.total);
	const original = quote.saved > 0 ? formatEuro(quote.was) : null;
	const label = original ? `Before discount ${original}, after discount ${total}` : `Box total ${total}`;
	return (
		<span className="ticket-prices">
			<RollingTicketText value={quote.total} text={label} delay={180}>
				{original && <del>{original}</del>}
				<strong>{total}</strong>
			</RollingTicketText>
		</span>
	);
}

export default function HeroOrderBox({
	showCheckout = false,
	onPickMore,
	onPickHint,
	featured,
	featuredVegan = false,
	addTreat,
	onCollapse,
	toggleRef,
}) {
	const { items, itemCount, quote, removeItem, checkoutUrl } = useCart();
	const newestFirst = [...items].reverse();
	const CountTag = onCollapse ? "button" : "span";
	return (
		<aside className="hero-order-box" data-mobile-expanded={onCollapse ? true : undefined} aria-label="Your treat box">
			<div className="treat-ticket-paper" aria-hidden="true" />
			<div className="treat-ticket-heading">
				<h2 id="your-box-heading">Your treat box</h2>
				<CountTag
					className="treat-ticket-count"
					ref={toggleRef}
					type={onCollapse ? "button" : undefined}
					onClick={onCollapse}
					aria-label={onCollapse ? "Close treat box details" : undefined}
					aria-expanded={onCollapse ? true : undefined}
					aria-live="polite"
					aria-atomic="true"
				>
					<RollingTicketText
						value={itemCount}
						text={`${itemCount} ${itemCount === 1 ? "treat" : "treats"}`}
						delay={85}
					/>
					{onCollapse && <span aria-hidden="true">⌃</span>}
				</CountTag>
			</div>
			<ul
				className="treat-ticket-rows"
				aria-label="Treats in your box"
				style={{ "--row-count": Math.max(1, items.length) }}
			>
				{items.length === 0 && (
					<li style={{ "--row-index": 0 }}>
						<button
							type="button"
							className="treat-ticket-cell treat-ticket-placeholder"
							onClick={(event) =>
								addTreat(featured, featuredVegan, event.currentTarget.querySelector(".treat-ticket-well"))
							}
						>
							<span className="treat-ticket-well" aria-hidden="true">+</span>
							<span className="treat-ticket-description">
								Add your first treat
								<small className="treat-ticket-recipe">
									{displayNames[featured.image]} · {featuredVegan ? "Vegan" : "Classic"}
								</small>
							</span>
						</button>
					</li>
				)}
				{newestFirst.map((item, index) => {
					const product = products.get(item.name);
					const name = displayNames[product.image];
					const recipe = item.vegan ? "Vegan" : "Classic";
					const label = `${item.name} (${recipe})`;
					return (
						<li key={label} style={{ "--row-index": index }}>
							<div
								className="treat-ticket-cell"
								data-product={product.image}
								data-vegan={item.vegan}
							>
								<span className="treat-ticket-well">
									<img
										src={getCookieThumbnail(product)}
										alt=""
									/>
								</span>
								<div className="treat-ticket-description">
									{name}
									<small className="treat-ticket-recipe">{recipe}</small>
								</div>
								<div className="treat-ticket-quantity">
									<button
										type="button"
										className="ticket-decrement"
										aria-label={`Remove one ${label}`}
										onClick={() => removeItem(item.name, item.vegan)}
									>
										−
									</button>
									<strong>
										<RollingTicketText
											value={item.quantity}
											text={`×${item.quantity}`}
										/>
									</strong>
									<button
										type="button"
										className="ticket-increment"
										aria-label={`Add another ${label}, ${item.quantity} in your box`}
										onClick={(event) =>
											addTreat(product, item.vegan, event.currentTarget)
										}
									>
										+
									</button>
								</div>
							</div>
						</li>
					);
				})}
			</ul>
			<div className="treat-ticket-total">
				{showCheckout ? (
					<ReceiptCheckout count={itemCount} url={checkoutUrl} onPickMore={onPickMore} onPickHint={onPickHint} />
				) : (
					<span className="ticket-total-label">Box total</span>
				)}
				<TicketPrices quote={quote} />
			</div>
		</aside>
	);
}
