import { Link, NavLink } from "react-router-dom";
import compactChristmasLogo from "../assets/christmas/gift-cookie-logo-compact.webp";
import christmasLogo from "../assets/christmas/gift-cookie-logo.webp";
import compactLogo200 from "../assets/christmas/gift-cookie-logo-compact-200.webp";
import compactLogo400 from "../assets/christmas/gift-cookie-logo-compact-400.webp";
import logo200 from "../assets/christmas/gift-cookie-logo-200.webp";
import logo400 from "../assets/christmas/gift-cookie-logo-400.webp";
import { storefrontTheme } from "../lib/storefrontTheme";
import Logo from "./Logo";

export function ChristmasLogo({ footer = false }) {
	const sizes = footer ? "(max-width: 700px) 116px, 174px" : "(max-width: 639px) clamp(144px,42vw,198px), clamp(172px,16vw,200px)";
	return (
		<Link to="/" className="christmas-logo">
			<picture>
				<source media="(max-width: 639px)" sizes={sizes}
					srcSet={`${compactLogo200} 200w, ${compactLogo400} 400w, ${compactChristmasLogo} 636w`}
					width="636" height="125" />
				<img src={christmasLogo} sizes={sizes}
					srcSet={`${logo200} 200w, ${logo400} 400w, ${christmasLogo} 828w`}
					loading={footer ? "lazy" : "eager"} width="828" height="240" alt="Bavo Bakes home" />
			</picture>
		</Link>
	);
}

export default function StorefrontHeader() {
	return (
		<header className="rolling-header" data-theme={storefrontTheme}>
			{storefrontTheme === "christmas" ? <ChristmasLogo /> : <Logo compact />}
			<nav aria-label="Main navigation">
				<NavLink to="/feedback">Feedback</NavLink>
				<NavLink to="/contact">Contact</NavLink>
			</nav>
		</header>
	);
}
