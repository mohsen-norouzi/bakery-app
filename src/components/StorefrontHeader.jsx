import { Link, NavLink } from "react-router-dom";
import compactChristmasLogo from "../assets/christmas/gift-cookie-logo-compact.webp";
import christmasLogo from "../assets/christmas/gift-cookie-logo.webp";
import { storefrontTheme } from "../lib/storefrontTheme";
import Logo from "./Logo";
import "./Storefront.css";

export function ChristmasLogo() {
	return (
		<Link to="/" className="christmas-logo">
			<picture>
				<source media="(max-width: 639px)" srcSet={compactChristmasLogo} width="636" height="125" />
				<img src={christmasLogo} width="828" height="240" alt="Bavo Bakes home" />
			</picture>
		</Link>
	);
}

export default function StorefrontHeader() {
	return (
		<header className="rolling-header" data-theme={storefrontTheme}>
			{storefrontTheme === "christmas" ? <ChristmasLogo /> : <Logo compact />}
			<nav aria-label="Main navigation">
				<NavLink to="/cookies">Cookies</NavLink>
				<NavLink to="/feedback">Feedback</NavLink>
			</nav>
		</header>
	);
}
