import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useReducer,
	useRef,
} from "react";
import { getOrderItems, newOrder, updateOrder } from "../lib/orderBoxes";
import { getQuote, MIN_ORDER_TREATS } from "../lib/pricing";
import { useLocation } from "react-router-dom";
import OrderScheduleDialog from "../components/OrderScheduleDialog";

const CartContext = createContext(null);

export function CartProvider({ children }) {
	const [order, dispatch] = useReducer(updateOrder, undefined, newOrder);
	const items = useMemo(() => getOrderItems(order), [order]);
	const quote = useMemo(() => getQuote(items), [items]);
	const { key: pageKey } = useLocation();
	const calendar = useRef(null);
	const canCheckout = quote.count >= MIN_ORDER_TREATS;
	const openCheckout = useCallback(() => calendar.current?.open(), []);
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
			canCheckout,
			openCheckout,
		}),
		[items, quote, addItem, removeItem, getQuantity, order, canCheckout, openCheckout],
	);

	return (
		<CartContext.Provider value={value}>
			{children}
			{canCheckout && <OrderScheduleDialog key={pageKey} ref={calendar} items={items} total={quote.total} />}
		</CartContext.Provider>
	);
}

export function useCart() {
	const context = useContext(CartContext);
	if (!context) throw new Error("useCart must be used within a CartProvider");
	return context;
}
