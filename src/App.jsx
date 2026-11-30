import { BrowserRouter, Navigate, Route, Routes, useMatch } from "react-router-dom";
import "./App.css";
import FloatingOrderButton from "./components/FloatingOrderButton";
import PageEnter from "./components/PageEnter";
import PageMeta from "./components/PageMeta";
import StorefrontHeader from "./components/StorefrontHeader";
import { CartProvider } from "./context/CartContext";
import { storefrontTheme } from "./lib/storefrontTheme";
import Contact from "./pages/Contact";
import Feedback from "./pages/Feedback";
import RollingHome from "./pages/RollingHome";

function SiteLayout() {
	const isFeedback = useMatch("/feedback");
	const contactRoute = useMatch("/contact");
	const seasonalContact = contactRoute && storefrontTheme === "christmas";
	return (
		<div className={`bg-cream font-sans${seasonalContact ? " contact-storefront" : ""}`}>
			{(isFeedback || contactRoute) && <StorefrontHeader />}
			<PageEnter>
				<Routes>
					<Route path="/" element={<RollingHome />} />
					<Route path="/feedback" element={<Feedback />} />
					<Route path="/contact" element={<Contact />} />
					<Route path="*" element={<Navigate to="/" replace />} />
				</Routes>
			</PageEnter>
			{isFeedback && <FloatingOrderButton />}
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
