import { Sparkle } from "../components/BakeryDecor";
import DeliveryPickup from "../components/DeliveryPickup";
import FeaturedCookies from "../components/FeaturedCookies";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import OurStory from "../components/OurStory";

function Home() {
	return (
		<>
			<main id="main-content">
				<Hero />
				<div className="season-ribbon">
					<span>HOMEMADE IN BARCELONA</span>
					<Sparkle />
					<span>CLASSIC &amp; VEGAN OPTIONS</span>
					<Sparkle />
					<span>BAKED TO ORDER</span>
					<Sparkle />
					<span>MADE FOR SHARING</span>
				</div>
				<FeaturedCookies />
				<OurStory />
				<DeliveryPickup />
			</main>
			<Footer />
		</>
	);
}
export default Home;
