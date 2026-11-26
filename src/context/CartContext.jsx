import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useReducer,
} from "react";
import { getOrderItems, newOrder, updateOrder } from "../lib/orderBoxes";
import { getQuote, MIN_ORDER_TREATS } from "../lib/pricing";
import { buildWhatsAppOrderUrl } from "../lib/whatsapp";

const CartContext = createContext(null);

export function CartProvider({ children }) {
	const [order, dispatch] = useReducer(updateOrder, undefined, newOrder);
	const items = useMemo(() => getOrderItems(order), [order]);
	const quote = useMemo(() => getQuote(items), [items]);
	const checkoutUrl = useMemo(
		() =>
			quote.count > 0 && quote.count < MIN_ORDER_TREATS
				? null
				: buildWhatsAppOrderUrl(items, order.boxes),
		[items, order.boxes, quote.count],
	);
	const addItem = useCallback(
		(name, vegan = false, onlyActive = false) =>
			dispatch({ type: "add", name, vegan, onlyActive }),
		[],
	);
	const removeItem = useCallback(
		(name, vegan = false, onlyActive = false) =>
			dispatch({ type: "remove", name, vegan, onlyActive }),
		[],
	);
	const getQuantity = useCallback(
		(name, vegan = false) =>
			items.find((item) => item.name === name && item.vegan === vegan)
				?.quantity ?? 0,
		[items],
	);
	const value = useMemo(
		() => ({
			items,
			itemCount: quote.count,
			quote,
			addItem,
			removeItem,
			getQuantity,
			order,
			dispatch,
			checkoutUrl,
		}),
		[items, quote, addItem, removeItem, getQuantity, order, checkoutUrl],
	);

	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
	const context = useContext(CartContext);
	if (!context) throw new Error("useCart must be used within a CartProvider");
	return context;
}
