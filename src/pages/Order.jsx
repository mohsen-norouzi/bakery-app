import { useRef, useState } from "react";
import HeroOrderBox from "../components/HeroOrderBox";
import { ArrowRightIcon, MinusIcon, PlusIcon } from "../components/icons";
import { useCart } from "../context/CartContext";
import { getCookieImageSrc } from "../lib/cookieImages";
import { COOKIES } from "../lib/cookies";
import { formatEuro, MIN_ORDER_TREATS } from "../lib/pricing";
import { useBoxPacking } from "../lib/useBoxPacking";
import "./Order.css";

const cookies = COOKIES.filter((product) => product.kind !== "brownie");
const brownie = COOKIES.find((product) => product.kind === "brownie");
const describe = (name, vegan) => `${vegan ? "vegan " : ""}${name}`;

function Quantity({ name, quantity, add, remove }) {
	return (
		<div className="order-stepper">
			<button type="button" aria-label={`Remove one ${name}`} onClick={remove}>
				<MinusIcon />
			</button>
			<span>{quantity}</span>
			<button type="button" aria-label={`Add one ${name}`} onClick={add}>
				<PlusIcon />
			</button>
		</div>
	);
}

function FlavourCard({ product, onAdd, onSelect }) {
	const [vegan, setVegan] = useState(false);
	const { getQuantity, removeItem } = useCart();
	const { name, description, price } = product;
	const quantity = getQuantity(name, vegan);
	const label = describe(name, vegan);
	const add = (event) => onAdd(product, vegan, event.currentTarget);
	return (
		<article className="order-card">
			<img
				className="order-product-photo"
				data-order-photo={product.image}
				src={
					product.kind === "brownie"
						? "/img/rolling/brownie-cutout.webp"
						: getCookieImageSrc(name)
				}
				alt={name}
				width="480"
				height="480"
			/>
			<div className="order-product-heading">
				<h3>{name}</h3>
				<span>{formatEuro(price)}</span>
			</div>
			<p>{description}</p>
			<div className="order-card-controls">
				{product.vegan !== false ? (
					<select
						aria-label={`Version of ${name}`}
						value={vegan ? "vegan" : "classic"}
						onChange={(event) => {
							const next = event.target.value === "vegan";
							setVegan(next);
							onSelect(product, next);
						}}
					>
						<option value="classic">Classic</option>
						<option value="vegan">Vegan</option>
					</select>
				) : (
					<span className="order-version">Classic</span>
				)}
				{quantity ? (
					<Quantity
						name={label}
						quantity={quantity}
						add={add}
						remove={() => removeItem(name, vegan)}
					/>
				) : (
					<button
						className="order-add"
						type="button"
						disabled={product.available === false}
						onClick={add}
						aria-label={`Add ${label}`}
					>
						Add <PlusIcon />
					</button>
				)}
			</div>
		</article>
	);
}

function BoxPanel({ flight, selection }) {
	const { itemCount, checkoutUrl } = useCart();
	return (
		<div className="order-panel">
			<HeroOrderBox
				featured={selection.product}
				featuredVegan={selection.vegan}
				page={flight.page}
				changePage={flight.changePage}
				addTreat={flight.addTreat}
			/>
			{itemCount > 0 && checkoutUrl ? (
				<a
					className="order-checkout"
					href={checkoutUrl}
					target="_blank"
					rel="noopener noreferrer"
				>
					Order on WhatsApp <ArrowRightIcon />
				</a>
			) : (
				<button className="order-checkout" type="button" disabled>
					{itemCount
						? `Add ${MIN_ORDER_TREATS - itemCount} more to order`
						: `Choose at least ${MIN_ORDER_TREATS} treats`}
				</button>
			)}
		</div>
	);
}

export default function Order() {
	const rootRef = useRef(null);
	const flight = useBoxPacking(rootRef);
	const [selection, setSelection] = useState({
		product: cookies[0],
		vegan: false,
	});
	function select(product, vegan) {
		setSelection({ product, vegan });
	}
	function add(product, vegan, trigger) {
		select(product, vegan);
		flight.addTreat(product, vegan, trigger);
	}
	return (
		<main id="main-content" className="order-page" ref={rootRef}>
			<BoxPanel flight={flight} selection={selection} />
			<section className="order-menu" aria-labelledby="flavours-heading">
				<div className="order-menu-intro">
					<h1 id="flavours-heading">
						Choose your <em>flavours.</em>
					</h1>
					<p>Mix classic and vegan cookies in the same box.</p>
				</div>
				<div className="order-products">
					{cookies.map((product) => (
						<FlavourCard
							key={product.image}
							product={product}
							onSelect={select}
							onAdd={add}
						/>
					))}
				</div>
				{brownie && (
					<section className="order-brownies">
						<h2>
							Something <em>extra.</em>
						</h2>
						<p>Brownies count toward your four-treat minimum.</p>
						<div className="order-products">
							<FlavourCard product={brownie} onSelect={select} onAdd={add} />
						</div>
					</section>
				)}
			</section>
		</main>
	);
}
