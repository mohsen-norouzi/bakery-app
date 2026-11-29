import { BrowserRouter, Route, Routes, useLocation, useMatch } from "react-router-dom";
import "./App.css";
import FloatingOrderButton from "./components/FloatingOrderButton";
import Header from "./components/Header";
import PageEnter from "./components/PageEnter";
import PageMeta from "./components/PageMeta";
import StorefrontHeader from "./components/StorefrontHeader";
import { CartProvider } from "./context/CartContext";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cookies from "./pages/Cookies";
import Feedback from "./pages/Feedback";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Order from "./pages/Order";
import Privacy from "./pages/Privacy";
import RollingHome from "./pages/RollingHome";
import Terms from "./pages/Terms";

function SiteLayout() {
	const { pathname } = useLocation();
	const isRollingHome = pathname === "/";
	const isFeedback = useMatch("/feedback");
	return (
		<div className="bg-cream font-sans">
			{!isRollingHome && (isFeedback ? <StorefrontHeader /> : <Header />)}
			<PageEnter>
				<Routes>
					<Route path="/" element={<RollingHome />} />
					<Route path="/old" element={<Home />} />
					<Route path="/order" element={<Order />} />
					<Route path="/cookies" element={<Cookies />} />
					<Route path="/about" element={<About />} />
					<Route path="/feedback" element={<Feedback />} />
					<Route path="/contact" element={<Contact />} />
					<Route path="/privacy" element={<Privacy />} />
					<Route path="/terms" element={<Terms />} />
					<Route path="*" element={<NotFound />} />
				</Routes>
			</PageEnter>
			{!isRollingHome && pathname !== "/order" && <FloatingOrderButton />}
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
