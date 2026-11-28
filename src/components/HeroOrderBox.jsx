import { useLayoutEffect, useRef, useState } from "react";
import { useCart } from "../context/CartContext";
import { COOKIES } from "../lib/cookies";
import { formatEuro, MIN_ORDER_TREATS } from "../lib/pricing";

const displayNames = {
	"sea-salt-chocolate-chip": "Sea salt",
	"cardamom-pistachio": "Pistachio",
	"hazelnut-chocolate": "Hazelnut",
	"chocolate-chip": "Choc chip",
	"triple-chocolate": "Triple choc",
	raisin: "Raisin",
	brownie: "Brownie",
};
const products = new Map(COOKIES.map((product) => [product.name, product]));

function RollingTicketText({ value, text = String(value), delay = 0 }) {
	const [{ from, to }, setRoll] = useState(() => ({ from: null, to: { value, text } }));
	const outgoing = useRef(null);
	const incoming = useRef(null);

	// Finish the visible roll before picking up the latest value from a burst of clicks.
	useLayoutEffect(() => {
		if (!from && to.text !== text) setRoll({ from: to, to: { value, text } });
	}, [from, to, value, text]);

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
			fill: "backwards",
		};
		const exit = outgoing.current.animate(
			[
				{ opacity: 1, transform: "translateY(0)" },
				{ opacity: 0, transform: `translateY(${direction * -85}%)` },
			],
			options,
		);
		const enter = incoming.current.animate(
			[
				{ opacity: 0, transform: `translateY(${direction * 85}%)` },
				{ opacity: 1, transform: "translateY(0)" },
			],
			options,
		);
		enter.onfinish = finish;
		preference.addEventListener("change", finish);
		return () => {
			enter.onfinish = null;
			exit.cancel();
			enter.cancel();
			preference.removeEventListener("change", finish);
		};
	}, [from, to, delay]);

	return (
		<span className="ticket-number">
			<span className="sr-only">{text}</span>
			<span ref={outgoing} className="ticket-number-out" aria-hidden="true">{from?.text}</span>
			<span ref={incoming} className="ticket-number-in" aria-hidden="true">
				{to.text}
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

export default function HeroOrderBox({
	showCheckout = false,
	onPickMore,
	onPickHint,
	featured,
	featuredVegan = false,
	addTreat,
}) {
	const { items, itemCount, quote, removeItem, checkoutUrl } = useCart();
	const newestFirst = [...items].reverse();
	return (
		<aside className="hero-order-box" aria-label="Your treat box">
			<div className="treat-ticket-paper" aria-hidden="true" />
			<div className="treat-ticket-heading">
				<h2 id="your-box-heading">Your treat box</h2>
				<span
					className="treat-ticket-count"
					aria-live="polite"
					aria-atomic="true"
				>
					<RollingTicketText
						value={itemCount}
						text={`${itemCount} ${itemCount === 1 ? "treat" : "treats"}`}
						delay={85}
					/>
				</span>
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
										src={`/img/rolling/thumb-${product.image}.webp`}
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
				<div className="ticket-prices">
					{showCheckout && <span className="sr-only">Box total </span>}
					{quote.saved > 0 && (
						<del>
							<span className="sr-only">Before discount </span>
							<RollingTicketText
								value={quote.was}
								text={formatEuro(quote.was)}
								delay={135}
							/>
						</del>
					)}
					<strong>
						{quote.saved > 0 && (
							<span className="sr-only">After discount </span>
						)}
						<RollingTicketText
							value={quote.total}
							text={formatEuro(quote.total)}
							delay={180}
						/>
					</strong>
				</div>
			</div>
		</aside>
	);
}
