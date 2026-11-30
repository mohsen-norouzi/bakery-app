import { StrictMode, useEffect } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";

const root = document.getElementById("root");

function StorefrontApp() {
	useEffect(() => {
		const frame = requestAnimationFrame(() => { delete root.dataset.firstPaint; });
		return () => cancelAnimationFrame(frame);
	}, []);
	return <App />;
}

const app = <StrictMode><StorefrontApp /></StrictMode>;
const pathname = window.location.pathname.replace(/\/$/, "").toLowerCase() || "/";
if (root.dataset.page === pathname) {
	hydrateRoot(root, app);
} else {
	// A static host may serve the home document for an old bookmark.
	createRoot(root).render(app);
}
