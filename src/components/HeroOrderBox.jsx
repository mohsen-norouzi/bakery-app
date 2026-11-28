import { useLayoutEffect, useRef } from "react";
import { useCart } from "../context/CartContext";
import { COOKIES } from "../lib/cookies";
import { formatEuro, MIN_ORDER_TREATS } from "../lib/pricing";
import { TICKET_ROWS_PER_PAGE } from "../lib/useTreatFlight";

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

// Dimensions of the matching ticket artwork.
const rowHeight = 72;
const paperEndsHeight = 176;

function TicketNumber({ value, text = String(value), delay = 0 }) {
	const previous = useRef({ value, text });
	const outgoing = useRef(null);
	const incoming = useRef(null);
	useLayoutEffect(() => {
		const last = previous.current;
		previous.current = { value, text };
		const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
		if (text === last.text || preference.matches) return;
		const direction = value >= last.value ? 1 : -1;
		const old = outgoing.current;
		old.textContent = last.text;
		const options = {
			duration: 320,
			delay,
			easing: "cubic-bezier(.22,1,.36,1)",
			fill: "backwards",
		};
		const exit = old.animate(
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
		function settle() {
			exit.cancel();
			enter.cancel();
		}
		preference.addEventListener("change", settle);
		return () => {
			settle();
			preference.removeEventListener("change", settle);
		};
	}, [value, text, delay]);

	return (
		<span className="ticket-number">
			<span ref={outgoing} className="ticket-number-out" aria-hidden="true" />
			<span ref={incoming} className="ticket-number-in">
				{text}
			</span>
		</span>
	);
}

function ReceiptCheckout({ count, url }) {
	if (count >= MIN_ORDER_TREATS && url) {
		return (
			<a
				className="ticket-checkout"
				href={url}
				target="_blank"
				rel="noopener noreferrer"
				title="Open your order in WhatsApp"
			>
				Checkout
			</a>
		);
	}

	const remaining = MIN_ORDER_TREATS - count;
	return (
		<button
			className="ticket-checkout"
			type="button"
			disabled
			title={`Add ${remaining} more ${remaining === 1 ? "treat" : "treats"} to check out`}
		>
			Checkout
		</button>
	);
}

export default function HeroOrderBox({
	showCheckout = false,
	featured,
	featuredVegan = false,
	page,
	changePage,
	addTreat,
}) {
	const { items, itemCount, quote, removeItem, checkoutUrl } = useCart();
	const pageCount = Math.max(1, Math.ceil(items.length / TICKET_ROWS_PER_PAGE));
	const current = Math.min(page, pageCount - 1);
	const end = items.length - current * TICKET_ROWS_PER_PAGE;
	const visibleItems = items
		.slice(Math.max(0, end - TICKET_ROWS_PER_PAGE), end)
		.reverse();
	const paperHeight = paperEndsHeight + (visibleItems.length + 1) * rowHeight;
	return (
		<aside
			className="hero-order-box"
			aria-label="Your treat box"
			style={{ aspectRatio: `434 / ${paperHeight}` }}
		>
			<div className="treat-ticket-paper" aria-hidden="true" />
			<div className="treat-ticket-heading">
				<h2 id="your-box-heading">Your treat box</h2>
				<span
					className="treat-ticket-count"
					aria-live="polite"
					aria-atomic="true"
				>
					<TicketNumber
						value={itemCount}
						text={`${itemCount} ${itemCount === 1 ? "treat" : "treats"}`}
						delay={85}
					/>
				</span>
			</div>
			<ul className="treat-ticket-rows" aria-label="Treats in your box">
				{visibleItems.map((item, index) => {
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
										<TicketNumber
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
				<li key="open-slot" style={{ "--row-index": visibleItems.length }}>
					<div className="treat-ticket-cell treat-ticket-placeholder">
						<button
							type="button"
							className="treat-ticket-well"
							aria-label={`Add ${featured.name} (${featuredVegan ? "Vegan" : "Classic"}) to your box`}
							onClick={(event) =>
								addTreat(featured, featuredVegan, event.currentTarget)
							}
						>
							+
						</button>
						<span className="ticket-placeholder-line" aria-hidden="true" />
						{pageCount > 1 && (
							<nav
								className="treat-ticket-pages"
								aria-label="Flavours in your box"
							>
								<button
									type="button"
									disabled={current === 0}
									onClick={() => changePage(current - 1)}
									aria-label="Previous box flavours"
								>
									‹
								</button>
								<span>
									{current + 1} / {pageCount}
								</span>
								<button
									type="button"
									disabled={current + 1 === pageCount}
									onClick={() => changePage(current + 1)}
									aria-label="More box flavours"
								>
									›
								</button>
							</nav>
						)}
					</div>
				</li>
			</ul>
			<div className="treat-ticket-total">
				{showCheckout ? (
					<ReceiptCheckout count={itemCount} url={checkoutUrl} />
				) : (
					<span className="ticket-total-label">Box total</span>
				)}
				<div className="ticket-prices">
					{showCheckout && <span className="sr-only">Box total </span>}
					{quote.saved > 0 && (
						<del>
							<span className="sr-only">Before discount </span>
							<TicketNumber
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
						<TicketNumber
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
