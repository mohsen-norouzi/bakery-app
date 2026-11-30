import { Basket } from "@phosphor-icons/react";
import { useLayoutEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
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

export default function StorefrontHeader({ showBasket = false }) {
	const { pathname } = useLocation();
	const { itemCount } = useCart();
	const menuRef = useRef(null);

	useLayoutEffect(() => {
		const menu = menuRef.current;
		const active = menu.querySelector('[aria-current="page"]');
		if (!active) {
			delete menu.dataset.measured;
			return;
		}
		const hover = window.matchMedia("(hover: hover)");
		function alignUnderline() {
			const focused = menu.querySelector("a:focus-visible");
			const hovered = hover.matches && menu.querySelector("a:hover");
			const link = focused || hovered || active;
			menu.style.setProperty("--underline-x", `${link.offsetLeft}px`);
			menu.style.setProperty("--underline-width", `${link.getBoundingClientRect().width}px`);
			menu.dataset.measured = "";
		}
		// Read after focus and hover have settled, including when Tab leaves the menu.
		let frame;
		function scheduleAlignment() {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(alignUnderline);
		}
		const events = ["focusin", "focusout", "pointerover", "pointerout"];
		for (const event of events) menu.addEventListener(event, scheduleAlignment);
		alignUnderline();
		const observer = new ResizeObserver(alignUnderline);
		observer.observe(menu);
		for (const link of menu.querySelectorAll("a")) observer.observe(link);
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			for (const event of events) menu.removeEventListener(event, scheduleAlignment);
		};
	}, [pathname]);

	return (
		<header className="rolling-header" data-theme={storefrontTheme}>
			{storefrontTheme === "christmas" ? <ChristmasLogo /> : <Logo compact />}
			<nav aria-label="Main navigation">
				<div ref={menuRef} className="storefront-menu">
					<NavLink className="storefront-menu-link" to="/" end>Cookies</NavLink>
					<NavLink className="storefront-menu-link" to="/feedback">Feedback</NavLink>
					<NavLink className="storefront-menu-link" to="/contact">Contact</NavLink>
					<span className="storefront-menu-indicator" aria-hidden="true" />
				</div>
				<div className="storefront-basket-slot" inert={!showBasket}>
					<div>
						<Link className="storefront-basket" to="/" aria-label={`Your treat box, ${itemCount} ${itemCount === 1 ? "treat" : "treats"}`}>
							<Basket size={23} aria-hidden="true" />
							<span className="storefront-basket-count" key={itemCount} aria-hidden="true">{itemCount}</span>
						</Link>
					</div>
				</div>
			</nav>
		</header>
	);
}
