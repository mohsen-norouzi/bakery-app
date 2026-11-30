import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { SiteLayout } from "./App";
import { CartProvider } from "./context/CartContext";

export function renderStorefront(pathname) {
	return renderToString(
		<StaticRouter location={pathname}><CartProvider><SiteLayout /></CartProvider></StaticRouter>,
	);
}
