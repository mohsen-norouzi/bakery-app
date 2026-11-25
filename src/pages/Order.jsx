import { useRef, useState } from "react";
import { BoxSizePicker, BoxSwitch, BoxTray } from "../components/BoxControls";
import {
	ArrowRightIcon,
	GiftIcon,
	MinusIcon,
	PlusIcon,
} from "../components/icons";
import { useCart } from "../context/CartContext";
import { getCookieImageSrc } from "../lib/cookieImages";
import { COOKIES } from "../lib/cookies";
import { groupItems } from "../lib/orderBoxes";
import { formatEuro } from "../lib/pricing";
import { useBoxPacking } from "../lib/useBoxPacking";
import "./Order.css";

const cookies = COOKIES.filter((product) => product.kind !== "brownie");
const brownie = COOKIES.find((product) => product.kind === "brownie");
const describe = (name, vegan) => `${vegan ? "vegan " : ""}${name}`;

function Quantity({ name, quantity, add, remove, full = false }) {
	return (
		<div className="order-stepper">
			<button type="button" aria-label={`Remove one ${name}`} onClick={remove}>
				<MinusIcon />
			</button>
			<span>{quantity}</span>
			<button
				type="button"
				aria-label={`Add one ${name}`}
				disabled={full}
				onClick={add}
			>
				<PlusIcon />
			</button>
		</div>
	);
}

function FlavourCard({ product, slots, full, onAdd, onRemove }) {
	const [vegan, setVegan] = useState(false);
	const photo = useRef(null);
	const { name, description, price } = product;
	const quantity = slots.filter(
		(item) => item.name === name && item.vegan === vegan,
	).length;
	const label = describe(name, vegan);
	const add = () => onAdd(name, vegan, photo.current);
	return (
		<article className="order-card">
			<img
				className="order-product-photo"
				ref={photo}
				src={getCookieImageSrc(name)}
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
						onChange={(event) => setVegan(event.target.value === "vegan")}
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
						remove={() => onRemove(name, vegan)}
						full={full}
					/>
				) : (
					<button
						className="order-add"
						type="button"
						disabled={full || product.available === false}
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

function BoxPanel({ slotRefs, onAdd, onRemove }) {
	const { order, dispatch, itemCount, quote, checkoutUrl } = useCart();
	const box = order.boxes[order.active];
	const count = box.slots.length;
	const full = count === box.size;
	const selected = groupItems(box.slots);
	const extras = groupItems(order.extras);
	const canAddBox = order.boxes.every((entry) => entry.slots.length > 0);
	return (
		<aside className="order-panel" aria-labelledby="your-box-heading">
			<div className="order-panel-top">
				<div className="order-panel-title">
					<h2 id="your-box-heading">Your cookie box</h2>
					<GiftIcon />
				</div>
				{order.boxes.length > 1 && <BoxSwitch />}
				<BoxSizePicker />
			</div>
			<div className="order-panel-scroll">
				<div className="order-tray-label">
					<span>{full ? "Box filled" : "Fill your box"}</span>
					<span aria-live="polite">
						{count} of {box.size}
					</span>
				</div>
				<BoxTray box={box} slotRefs={slotRefs} />
				{count === 0 && (
					<p className="order-empty">
						Choose a flavour to fill your first space.
					</p>
				)}
				{selected.length > 0 && (
					<ul className="order-lines">
						{selected.map(({ name, vegan, quantity }) => (
							<li key={describe(name, vegan)}>
								<span>
									{name}
									{vegan && <small> · Vegan</small>}
								</span>
								<Quantity
									name={describe(name, vegan)}
									quantity={quantity}
									add={() => onAdd(name, vegan)}
									remove={() => onRemove(name, vegan)}
									full={full}
								/>
							</li>
						))}
					</ul>
				)}
				{extras.length > 0 && (
					<div className="order-extras">
						<span>Alongside your box</span>
						<ul className="order-lines">
							{extras.map(({ name, quantity }) => (
								<li key={name}>
									<span>{name}</span>
									<Quantity
										name={name}
										quantity={quantity}
										add={() => onAdd(name, false)}
										remove={() => onRemove(name, false)}
									/>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
			<div className="order-panel-bottom">
				<div className="order-total">
					<span>Order total</span>
					<strong>{formatEuro(quote.total)}</strong>
				</div>
				{itemCount ? (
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
						Choose a flavour to start
					</button>
				)}
				<button
					className="order-another"
					type="button"
					disabled={!canAddBox && order.boxes[order.active].slots.length === 0}
					onClick={() => dispatch({ type: "new" })}
				>
					<PlusIcon />
					{canAddBox || order.boxes.length === 1
						? "Add another box"
						: "Fill empty box"}
				</button>
			</div>
		</aside>
	);
}

export default function Order() {
	const { order } = useCart();
	const { box, slotRefs, add, remove } = useBoxPacking();

	return (
		<main id="main-content" className="order-page">
			<BoxPanel slotRefs={slotRefs} onAdd={add} onRemove={remove} />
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
							slots={box.slots}
							full={box.slots.length === box.size}
							onAdd={add}
							onRemove={remove}
						/>
					))}
				</div>
				{brownie && (
					<section className="order-brownies">
						<h2>
							Something <em>extra.</em>
						</h2>
						<p>Brownies are ordered separately from your cookie box.</p>
						<div className="order-products">
							<FlavourCard
								product={brownie}
								slots={order.extras}
								onAdd={add}
								onRemove={remove}
							/>
						</div>
					</section>
				)}
			</section>
		</main>
	);
}
