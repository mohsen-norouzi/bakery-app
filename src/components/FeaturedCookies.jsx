import { Link } from "react-router-dom";
import { COOKIES } from "../lib/cookies";
import { Sparkle } from "./BakeryDecor";
import CookieCard from "./CookieCard";
import { ArrowRightIcon } from "./icons";
import Reveal from "./Reveal";

function FeaturedCookies() {
	return (
		<section id="favourites" className="classic-section season-section">
			<div className="season-container">
				<Reveal className="classic-heading">
					<div>
						<p className="season-eyebrow">
							<Sparkle /> ALWAYS A GOOD IDEA
						</p>
						<h2>
							Our everyday <em>favourites.</em>
						</h2>
						<p>Homemade cookies, baked fresh and ready to make your day.</p>
					</div>
					<Link className="season-text-link" to="/cookies#classics">
						Explore all cookies <ArrowRightIcon />
					</Link>
				</Reveal>
				<div className="classic-cookie-grid">
					{COOKIES.slice(0, 3).map((cookie) => (
						<CookieCard key={cookie.name} {...cookie} />
					))}
				</div>
			</div>
		</section>
	);
}
export default FeaturedCookies;
