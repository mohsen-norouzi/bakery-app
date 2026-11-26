import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { COOKIES } from "../lib/cookies";
import { formatEuro } from "../lib/pricing";
import { ticketPlaces } from "../lib/useTreatFlight";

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

const awningStripes = Array.from({ length: 8 }, (_, i) => i * 54);
const paperOutline = `M1 14Q1 2 14 2H420Q433 2 433 14V246
	A10 10 0 0 0 433 266V310${"l-9 6-9-6".repeat(24)}
	V266A10 10 0 0 0 1 246Z`;

function TicketPaper() {
	return (
		<svg
			className="treat-ticket-paper"
			viewBox="0 0 434 320"
			aria-hidden="true"
		>
			<defs>
				<clipPath id="treat-ticket-cut">
					<path d={paperOutline} />
				</clipPath>
			</defs>
			<g clipPath="url(#treat-ticket-cut)">
				<rect width="434" height="320" fill="#fcf5eb" />
				<rect y="256" width="434" height="64" fill="#f6e7d3" />
				{awningStripes.map((x, i) => (
					<path
						key={x}
						d={`M${x + 1} 1h54v26q-27 28-54 0Z`}
						fill={i % 2 ? "#e7c49c" : "#f3dec0"}
						stroke="#c6a583"
					/>
				))}
				<path
					d="M12 256h410"
					stroke="#c6a583"
					strokeWidth="1.3"
					strokeDasharray="4 5"
				/>
			</g>
			<path d={paperOutline} fill="none" stroke="#c6a583" strokeWidth="1.25" />
		</svg>
	);
}

export default function HeroOrderBox({ featured, page, changePage, addTreat }) {
	const { items, itemCount, quote } = useCart();
	const pageCount = Math.max(1, Math.ceil(items.length / ticketPlaces.length));
	const current = Math.min(page, pageCount - 1);
	const start = current * ticketPlaces.length;
	const offerFeatured = !items.some((item) => item.name === featured.name);
	return (
		<aside className="hero-order-box" aria-labelledby="treat-ticket-title">
			<TicketPaper />
			<div className="treat-ticket-heading">
				<h2 id="treat-ticket-title">Your treat box</h2>
				<span className="treat-ticket-count" aria-live="polite">
					<span key={itemCount} className="ticket-text-in">
						{itemCount} {itemCount === 1 ? "treat" : "treats"}
					</span>
				</span>
			</div>
			<ul className="treat-ticket-grid" aria-label="Treats in your box">
				{ticketPlaces.map((place) => {
					const item = items[start + place];
					if (!item) {
						const firstEmpty = offerFeatured && start + place === items.length;
						return (
							<li key={place}>
								{firstEmpty ? (
									<button
										className="treat-ticket-cell"
										type="button"
										onClick={() => addTreat(featured)}
										aria-label={`Add ${featured.name} to your box`}
									>
										<span
											className="treat-ticket-well is-empty"
											aria-hidden="true"
										>
											+
										</span>
										<span
											key={featured.image}
											className="treat-ticket-add ticket-text-in"
										>
											Add {displayNames[featured.image]}
										</span>
									</button>
								) : (
									<Link
										className="treat-ticket-cell"
										to="/order"
										aria-label="Choose a treat"
									>
										<span
											className="treat-ticket-well is-empty"
											aria-hidden="true"
										>
											+
										</span>
									</Link>
								)}
							</li>
						);
					}
					const product = products.get(item.name);
					const name = displayNames[product.image];
					const label = `${item.name}${item.vegan ? " (vegan)" : ""}`;
					return (
						<li key={label}>
							<button
								className="treat-ticket-cell"
								type="button"
								data-product={product.image}
								data-vegan={item.vegan}
								onClick={() => addTreat(product, item.vegan)}
								aria-label={`Add another ${label}, ${item.quantity} in your box`}
							>
								<span className="treat-ticket-well">
									<img
										src={`/img/rolling/thumb-${product.image}.webp`}
										alt=""
									/>
								</span>
								<span className="treat-ticket-description ticket-text-in">
									<span>
										{name}
										{item.vegan && <small> · Vegan</small>}
									</span>
									<strong key={item.quantity} className="ticket-text-in">
										×{item.quantity}
									</strong>
								</span>
								<span className="treat-ticket-plus" aria-hidden="true">
									+
								</span>
							</button>
						</li>
					);
				})}
			</ul>
			{pageCount > 1 && (
				<nav className="treat-ticket-pages" aria-label="Flavours in your box">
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
			<Link
				className="treat-ticket-total"
				to="/order"
				aria-label={`Review your box, total ${formatEuro(quote.total)}`}
			>
				<span>Box total</span>
				<strong key={quote.total} className="ticket-text-in">
					{formatEuro(quote.total)}
				</strong>
			</Link>
		</aside>
	);
}
