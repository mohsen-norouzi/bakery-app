import { useCart } from "../context/CartContext";
import { COOKIES } from "../lib/cookies";
import { getCookieThumbnail } from "../lib/cookieImages";
import { BOX_SIZES } from "../lib/orderBoxes";
import { formatEuro, getPackPrice } from "../lib/pricing";

const pocketNumbers = Array.from(
	{ length: Math.max(...BOX_SIZES) },
	(_, i) => i + 1,
);
const thumbnails = Object.fromEntries(
	COOKIES.filter((item) => item.kind !== "brownie").map((cookie) => [
		cookie.name,
		getCookieThumbnail(cookie),
	]),
);
const describe = (name, vegan) => `${vegan ? "vegan " : ""}${name}`;

export function BoxSizePicker({ compact = false }) {
	const { order, dispatch } = useCart();
	const box = order.boxes[order.active];
	const count = box.slots.length;
	return (
		<fieldset className={compact ? "hero-box-sizes" : "order-sizes"}>
			<legend className={compact ? "sr-only" : undefined}>
				Choose your box size
			</legend>
			{BOX_SIZES.map((size) => (
				<button
					key={size}
					type="button"
					aria-label={`Box of ${size}`}
					aria-pressed={box.size === size}
					disabled={count > size}
					title={
						count > size
							? `Remove ${count - size} to choose this size`
							: compact
								? undefined
								: `Box of ${size} from ${formatEuro(getPackPrice(size))}`
					}
					onClick={() => dispatch({ type: "resize", size })}
				>
					<strong>{size}</strong>
					{!compact && <span>from {formatEuro(getPackPrice(size))}</span>}
				</button>
			))}
		</fieldset>
	);
}

export function BoxSwitch({ compact = false }) {
	const { order, dispatch } = useCart();
	return (
		<select
			className="order-box-switch"
			aria-label="Box to fill"
			value={order.active}
			onChange={(event) =>
				dispatch({ type: "select", index: Number(event.target.value) })
			}
		>
			{order.boxes.map((entry, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: Box numbers are permanent positions in this order.
				<option key={index} value={index}>
					{compact
						? `Cookie box ${index + 1}`
						: `Box ${index + 1} · ${entry.slots.length} of ${entry.size}`}
				</option>
			))}
		</select>
	);
}

export function BoxTray({ box, slotRefs, compact = false }) {
	return (
		<ol
			className={compact ? "hero-box-tray" : "order-tray"}
			data-size={box.size}
			aria-label="Cookie spaces"
		>
			{pocketNumbers.slice(0, box.size).map((number) => {
				const i = number - 1;
				const unit = box.slots[i];
				return (
					<li
						key={number}
						ref={(node) => {
							if (slotRefs) slotRefs.current[i] = node;
						}}
					>
						{unit ? (
							<img
								src={thumbnails[unit.name]}
								alt={describe(unit.name, unit.vegan)}
							/>
						) : (
							<span>
								<span className="sr-only">Empty space </span>
								{i + 1}
							</span>
						)}
					</li>
				);
			})}
		</ol>
	);
}
