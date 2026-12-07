import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { SiteLayout } from "./App";
import { CartProvider } from "./context/CartContext";
import { getPageSeo } from "./lib/seo";

export function renderStorefrontHead(pathname) {
	const { title, canonical, meta, schemas } = getPageSeo(pathname);
	return renderToStaticMarkup(
		<>
			<title>{title}</title>
			<link rel="canonical" href={canonical} />
			{meta.map(tag => <meta key={tag.name ?? tag.property} {...tag} />)}
			{Object.entries(schemas).map(([id, data]) => data && (
				<script key={id} id={id} type="application/ld+json" dangerouslySetInnerHTML={{
					__html: JSON.stringify(data).replace(/</g, "\\u003c"),
				}} />
			))}
		</>,
	);
}

export function renderStorefront(pathname) {
	return renderToString(
		<StaticRouter location={pathname}><CartProvider><SiteLayout /></CartProvider></StaticRouter>,
	);
}
