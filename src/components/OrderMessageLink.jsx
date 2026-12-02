import { useCart } from "../context/CartContext";
import { buildWhatsAppOrderUrl } from "../lib/whatsapp";

// A general enquiry can go straight to chat. An order goes through the same calendar as the basket.
export default function OrderMessageLink({ children, ...props }) {
	const { canCheckout, openCheckout } = useCart();
	if (canCheckout) {
		return <button {...props} type="button" aria-haspopup="dialog" onClick={openCheckout}>{children}</button>;
	}
	return <a {...props} href={buildWhatsAppOrderUrl()} target="_blank" rel="noopener noreferrer">{children}</a>;
}
