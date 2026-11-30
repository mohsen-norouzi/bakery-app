import { BrowserRouter, Navigate, Route, Routes, useMatch } from "react-router-dom";
import IcingSnow from "./components/IcingSnow";
import PageEnter from "./components/PageEnter";
import PageMeta from "./components/PageMeta";
import StorefrontHeader from "./components/StorefrontHeader";
import { CartProvider } from "./context/CartContext";
import { storefrontTheme } from "./lib/storefrontTheme";
import Contact from "./pages/Contact";
import Feedback from "./pages/Feedback";
import RollingHome from "./pages/RollingHome";

export function SiteLayout() {
	const isHome = useMatch("/");
	const contactRoute = useMatch("/contact");
	const seasonalContact = contactRoute && storefrontTheme === "christmas";
	return (
		<div className={`font-sans${isHome ? " cookies-storefront" : seasonalContact ? " contact-storefront" : ""}`}>
			<StorefrontHeader showBasket={!isHome} />
			<div className="storefront-scene">
				{storefrontTheme === "christmas" && <IcingSnow />}
				<PageEnter>
					<Routes>
						<Route path="/" element={<RollingHome />} />
						<Route path="/feedback" element={<Feedback />} />
						<Route path="/contact" element={<Contact />} />
						<Route path="*" element={<Navigate to="/" replace />} />
					</Routes>
				</PageEnter>
			</div>
		</div>
	);
}

function App() {
	return (
		<BrowserRouter>
			<PageMeta />
			<CartProvider>
				<SiteLayout />
			</CartProvider>
		</BrowserRouter>
	);
}

export default App;
