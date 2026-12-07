import { storefrontTheme } from "../lib/storefrontTheme";
import FooterColumn from "./FooterColumn";
import { HeartIcon } from "./icons";
import Logo from "./Logo";
import { ChristmasLogo } from "./StorefrontHeader";

const CONNECT_LINKS = [
	{ label: "Instagram", to: "https://instagram.com/bavobakes" },
	{ label: "WhatsApp", to: "https://wa.me/34666611091" },
	{ label: "Email", to: "mailto:hello@bavobakes.com" },
];

function Footer({ storefront = false }) {
	return (
		<footer className="season-footer bg-cream" data-theme={storefront ? storefrontTheme : undefined}>
			{!storefront && (
				<div className="season-footer-note">
					<HeartIcon /> Good cookies. Made with love.
				</div>
			)}
			<div className="footer-inner mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
				<div className="footer-main grid gap-12 lg:grid-cols-[auto_1fr] lg:items-start lg:gap-16">
					<div className="flex justify-center lg:justify-start">
						{storefront && storefrontTheme === "christmas" ? <ChristmasLogo footer /> : <Logo stacked large />}
					</div>

					<div className="footer-columns grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-4">
						<FooterColumn
							title="SHOP"
							links={[{ label: "Cookies", to: "/" }]}
						/>
						<FooterColumn
							title="INFO"
							links={[{ label: "Feedback", to: "/feedback" }, { label: "Contact", to: "/contact" }]}
						/>
						<FooterColumn title="CONNECT" links={CONNECT_LINKS} />

						<div>
							<div className="footer-love-heading flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-brown/50">
								<span>MADE WITH LOVE</span>
								<HeartIcon className="h-3 w-3 text-brown" />
							</div>
							<p className="mt-4 font-display text-base text-brown italic">
								in Barcelona
							</p>
							<p className="mt-2 text-sm text-brown/60">
								Thanks for supporting my small business.
							</p>
						</div>
					</div>
				</div>

				<div className="footer-legal mt-14 flex flex-col items-center justify-between gap-4 border-t border-brown/15 pt-8 text-xs text-brown/60 sm:flex-row">
					<p>© 2026 Bavo Bakes. All rights reserved.</p>
					<p>
						Design &amp; build —{" "}
						<a
							href="https://itsmohsen.com"
							target="_blank"
							rel="noopener noreferrer"
							className="transition-colors hover:text-brown"
						>
							Mohsen
						</a>
					</p>
				</div>
			</div>
		</footer>
	);
}

export default Footer;
