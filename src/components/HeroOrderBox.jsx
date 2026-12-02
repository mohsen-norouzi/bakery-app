import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useCart } from "../context/CartContext";
import { ALL_PRODUCTS } from "../lib/cookies";
import { getCookieThumbnail } from "../lib/cookieImages";
import { formatEuro, MIN_ORDER_TREATS } from "../lib/pricing";
import { LeafIcon } from "./icons";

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

function ReceiptCheckout({ count, onPickMore, onPickHint }) {
	const { openCheckout } = useCart();
	if (count === 0) return null;
	const ready = count >= MIN_ORDER_TREATS;
	const label = ready ? "Schedule order" : `Pick ${MIN_ORDER_TREATS - count} more`;
	return (
		<span className="ticket-action">
			<span className="ticket-action-face" data-ready={ready} aria-hidden="true">
				<RollingTicketText value={count} text={label} />
				<span>→</span>
			</span>
			{ready ? (
				<button
					type="button"
					className="ticket-checkout"
					onClick={openCheckout}
					aria-label={label}
					aria-haspopup="dialog"
					title="Choose a date and time"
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
	const mobile = useSyncExternalStore(subscribeToPhoneWidth, isPhoneWidth, () => null);
	// Keep the visible box mounted as its first-paint CSS gives way to the viewport subscription.
	return (
		<>
			{mobile !== true && <HeroOrderBox {...props} />}
			{mobile !== false && <MobileOrderBox {...props} />}
		</>
	);
}

function MobileOrderBox(props) {
	const { items, itemCount, quote } = useCart();
	const [expanded, setExpanded] = useState(false);
	const [{ columns, maxRows }, setLayout] = useState({ columns: 1, maxRows: 1 });
	const rows = Math.min(maxRows, Math.ceil((items.length + 1) / columns));
	const emptySlots = Math.max(1, columns * rows - items.length);
	const slotRow = index => 1 + Math.floor(index / columns) % rows;
	const stripRef = useRef(null);
	const toggle = useRef(null);
	const wasExpanded = useRef(false);
	const previousBox = useRef(null);
	const showDetails = useCallback((open) => {
		const box = toggle.current.closest(".hero-order-box");
		previousBox.current = {
			height: box.getBoundingClientRect().height,
			footerTop: box.querySelector(".strip-footer, .treat-ticket-total").getBoundingClientRect().top,
		};
		setExpanded(open);
	}, []);
	useLayoutEffect(() => {
		if (expanded) return;
		const strip = stripRef.current;
		const stage = strip.closest(".rolling-stage");
		const recipe = stage.querySelector(".rolling-recipe");
		const list = strip.querySelector(".strip-items");
		function fitStrip() {
			// Budget from a single row, independently of the current or animated panel height.
			const slot = list.querySelector(".strip-treat");
			if (!slot?.offsetWidth) return;
			const slotHeight = slot.offsetHeight;
			const listStyle = getComputedStyle(list);
			const lineStyle = getComputedStyle(list.parentElement);
			const firstRowBottom = list.offsetTop + slotHeight + parseFloat(listStyle.paddingTop)
				+ parseFloat(listStyle.paddingBottom) + parseFloat(lineStyle.paddingBottom) + strip.clientTop * 2;
			const spare = recipe.offsetTop - strip.offsetTop - firstRowBottom - 16;
			const css = getComputedStyle(strip);
			const shelfHeight = parseFloat(css.getPropertyValue("--shelf-drop")) + parseFloat(css.getPropertyValue("--shelf-height"));
			const hanging = spare >= shelfHeight;
			strip.toggleAttribute("data-hanging", hanging);
			const width = list.clientWidth - parseFloat(listStyle.paddingLeft) - parseFloat(listStyle.paddingRight);
			const gap = parseFloat(listStyle.columnGap);
			const columns = Math.max(1, Math.floor((width + gap) / (slot.offsetWidth + gap)));
			const maxRows = 1 + Math.floor(Math.max(0, spare - (hanging ? shelfHeight : 0)) / (slotHeight + gap));
			setLayout(old => old.columns === columns && old.maxRows === maxRows ? old : { columns, maxRows });
		}
		fitStrip();
		const observer = new ResizeObserver(fitStrip);
		for (const element of [stage, recipe, list]) observer.observe(element);
		return () => observer.disconnect();
	}, [expanded, props.featured]);
	useLayoutEffect(() => {
		if (expanded || wasExpanded.current) toggle.current?.focus({ preventScroll: true });
		wasExpanded.current = expanded;
		const previous = previousBox.current;
		previousBox.current = null;
		if (!previous || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const box = toggle.current.closest(".hero-order-box");
		const timing = { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" };
		const resize = box.animate([{ height: `${previous.height}px` }, { height: `${box.offsetHeight}px` }], timing);
		const footer = box.querySelector(".strip-footer, .treat-ticket-total");
		const dy = previous.footerTop - footer.getBoundingClientRect().top;
		const slide = footer.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], timing);
		return () => { resize.cancel(); slide.cancel(); };
	}, [expanded]);
	useEffect(() => {
		if (!expanded) return;
		const box = toggle.current.closest(".hero-order-box");
		function closeOnOutsideClick(event) {
			if (box.contains(event.target) || event.target.closest("dialog[open]")) return;
			// Let the outside control keep focus when the box folds away.
			wasExpanded.current = false;
			showDetails(false);
		}
		function escape(event) {
			if (event.key === "Escape" && !document.querySelector("dialog[open]")) showDetails(false);
		}
		document.addEventListener("click", closeOnOutsideClick, true);
		window.addEventListener("keydown", escape);
		return () => {
			document.removeEventListener("click", closeOnOutsideClick, true);
			window.removeEventListener("keydown", escape);
		};
	}, [expanded, showDetails]);
	if (expanded) {
		return (
			<HeroOrderBox
				{...props}
				toggleRef={toggle}
				onCollapse={() => showDetails(false)}
				onPickMore={() => {
					wasExpanded.current = false;
					showDetails(false);
					props.onPickMore();
				}}
			/>
		);
	}
	return (
		<aside ref={stripRef} className="hero-order-box mobile-order-strip" aria-label="Your treat box">
			<div className="strip-awning" aria-hidden="true" />
			<div className="strip-line">
				<ul className="strip-items" aria-label="Treats in your box" style={{ "--strip-capacity": columns, "--strip-rows": rows }}>
					{items.map(({ name, vegan, quantity }, index) => {
						const product = products.get(name);
						const recipe = vegan ? "Vegan" : "Classic";
						return (
							<li key={`${product.image}-${recipe}`} style={{ gridRow: slotRow(index) }}>
								<button type="button" className="strip-treat" data-product={product.image} data-vegan={vegan}
									aria-label={`Review ${name} (${recipe}), quantity ${quantity}`} onClick={() => showDetails(true)}>
									<span className="treat-ticket-well"><img src={getCookieThumbnail(product)} alt="" /></span>
									{vegan && <span className="strip-vegan-badge" aria-hidden="true"><LeafIcon /></span>}
									<span className="strip-quantity" aria-hidden="true"><RollingTicketText value={quantity} /></span>
								</button>
							</li>
						);
					})}
					{Array.from({ length: emptySlots }, (_, index) => {
						if (index === 0) {
							return (
								<li key="add-featured" style={{ gridRow: slotRow(items.length) }}>
									<button type="button" className="strip-treat treat-ticket-placeholder"
										aria-label={`${itemCount ? "Add" : "Add your first treat:"} ${props.featured.name}, ${props.featuredVegan ? "Vegan" : "Classic"}`}
										onClick={() => props.addTreat(props.featured, props.featuredVegan)}>
										<span className="treat-ticket-well" aria-hidden="true" />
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
					<ReceiptCheckout count={itemCount} onPickMore={props.onPickMore} onPickHint={props.onPickHint} />
					<button ref={toggle} type="button" className="strip-total" aria-expanded={false}
						aria-label={`Review your treat box, ${itemCount} ${itemCount === 1 ? "treat" : "treats"}, ${formatEuro(quote.total)}`}
						onClick={() => showDetails(true)}>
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
		<span className="ticket-prices" data-total={total}>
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
	const { items, itemCount, quote, removeItem } = useCart();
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
					<ReceiptCheckout count={itemCount} onPickMore={onPickMore} onPickHint={onPickHint} />
				) : (
					<span className="ticket-total-label">Box total</span>
				)}
				<TicketPrices quote={quote} />
			</div>
		</aside>
	);
}
