import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { BoxSizePicker, BoxSwitch, BoxTray } from "./BoxControls";
import { ArrowRightIcon, PlusIcon } from "./icons";

export default function HeroOrderBox() {
	const { order, dispatch, itemCount, checkoutUrl } = useCart();
	const box = order.boxes[order.active];
	const count = box.slots.length;
	const newBoxLabel = order.boxes.some((entry) => !entry.slots.length)
		? "Fill empty box"
		: "Add another box";
	return (
		<aside className="hero-order-box" aria-label="Your cookie box">
			<div className="hero-box-heading">
				{order.boxes.length > 1 ? (
					<BoxSwitch compact />
				) : (
					<h2>Your cookie box</h2>
				)}
				<BoxSizePicker compact />
			</div>
			<div className="hero-box-contents">
				<BoxTray box={box} compact />
				<div className="hero-box-progress">
					<span role="status" aria-label={`${count} of ${box.size} cookies`}>
						{count} / {box.size}
					</span>
					{count > 0 && (
						<button
							type="button"
							className="hero-box-new"
							title={newBoxLabel}
							aria-label={newBoxLabel}
							onClick={() => dispatch({ type: "new" })}
						>
							<PlusIcon /> Box
						</button>
					)}
				</div>
			</div>
			<div className="hero-box-footer">
				{itemCount > 0 ? (
					<a href={checkoutUrl} target="_blank" rel="noopener noreferrer">
						Order on WhatsApp <ArrowRightIcon />
					</a>
				) : (
					<Link to="/order">
						Choose cookies <ArrowRightIcon />
					</Link>
				)}
			</div>
		</aside>
	);
}
