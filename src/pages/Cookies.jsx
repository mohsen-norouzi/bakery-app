import { Sparkle } from "../components/BakeryDecor";
import CookiesCatalog from "../components/CookiesCatalog";
import CtaBanner from "../components/CtaBanner";
import Footer from "../components/Footer";

import QuotePrice from "../components/QuotePrice";
import Reveal from "../components/Reveal";
import { useCart } from "../context/CartContext";
import { ACTIVE_COLLECTION } from "../lib/cookies";

function Cookies() {
	const { itemCount, quote } = useCart();

	return (
		<>
			<section className="season-shop-intro">
				<img src="/img/cookies-bg.webp" alt="" aria-hidden="true" />
				<div className="season-container">
					<p className="season-eyebrow">
						<Sparkle /> FRESH FROM THE OVEN
					</p>
					<h1>
						Pick your treats.
						<br />
						<em>Find your favourites.</em>
					</h1>
					<p>
						{ACTIVE_COLLECTION === "christmas" ? "Christmas cookies, everyday favourites and fudgy brownies" : "Cookies and fudgy brownies"},
						{" "}handmade in Barcelona and baked to order. Find your favourite flavours and make a box of your own.
					</p>
					<a className="season-text-link" href="#classics">
						Browse our cookies ↓
					</a>
				</div>
			</section>

			<CookiesCatalog />
			<Reveal>
				<CtaBanner
					heading="Not sure what to pick?"
					highlight="We're happy to help."
					subtext="Send us a message and we'll help you find your perfect box of cookies."
					primaryLabel="CONTACT US"
					primaryTo="/contact"
					secondaryLabel={
						itemCount > 0 ? (
							<>
								ORDER NOW
								<QuotePrice quote={quote} />
							</>
						) : (
							"ORDER NOW"
						)
					}
					secondaryTo="/order"
					align="left"
				/>
			</Reveal>
			<Reveal>
				<Footer />
			</Reveal>
		</>
	);
}

export default Cookies;
