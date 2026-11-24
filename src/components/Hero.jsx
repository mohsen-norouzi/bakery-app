import { Link } from "react-router-dom";
import { Sparkle } from "./BakeryDecor";
import { ArrowDownIcon, ArrowRightIcon } from "./icons";

function Hero() {
	return (
		<section className="bakery-hero" aria-labelledby="hero-title">
			<div className="bakery-hero-photo">
				<img
					src="/img/hero-1.webp"
					alt="A homemade chocolate chip cookie beside a ribbon-tied Bavo Bakes gift bag"
					width="1600"
					height="900"
					fetchPriority="high"
				/>
			</div>
			<div className="bakery-hero-shade" aria-hidden="true" />
			<div className="season-container hero-content">
				<div className="hero-copy">
					<p className="season-eyebrow">
						<Sparkle /> HOMEMADE IN BARCELONA
					</p>
					<h1 id="hero-title">
						Made with love.
						<br />
						<em>Baked to share.</em>
					</h1>
					<p className="hero-description">
						Your favourite cookies and fudgy brownies, baked fresh in small
						batches. From our kitchen in Barcelona to your happy moments.
					</p>
					<div className="hero-actions">
						<Link className="season-button" to="/cookies#classics">
							Choose your cookies <ArrowRightIcon />
						</Link>
						<Link className="season-text-link" to="/about">
							Our story <ArrowRightIcon />
						</Link>
					</div>
					<p className="hero-footnote">
						<span /> Classic &amp; vegan options. Baked to order.
					</p>
				</div>
			</div>
			<a
				className="hero-scroll"
				href="#favourites"
				aria-label="Discover our favourite cookies"
			>
				<ArrowDownIcon />
			</a>
			<span className="hero-photo-note">A little box of happiness.</span>
		</section>
	);
}
export default Hero;
