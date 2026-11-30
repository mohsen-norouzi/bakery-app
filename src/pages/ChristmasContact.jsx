import { useEffect, useRef, useState } from "react";
import seatedBavo from "../assets/christmas/bavo-seated.webp";
import brassTicket from "../assets/christmas/brass-ticket.webp";
import { FAQS } from "../components/FaqSection";
import Footer from "../components/Footer";
import {
	ClockIcon,
	InstagramIcon,
	MailIcon,
	MapPinIcon,
	WhatsappIcon,
} from "../components/icons";
import { useCart } from "../context/CartContext";
import { buildWhatsAppOrderUrl } from "../lib/whatsapp";
import "./ChristmasContact.css";

export default function ChristmasContact() {
	const dialog = useRef(null);
	const [section, setSection] = useState("order");
	const [signReady, setSignReady] = useState(false);

	useEffect(() => {
		let mounted = true;
		const artwork = [brassTicket, seatedBavo].map((src) => {
			const image = new Image();
			image.src = src;
			return image.decode();
		});
		Promise.allSettled(artwork).then(() => {
			if (mounted) setSignReady(true);
		});
		return () => { mounted = false; };
	}, []);
	const { checkoutUrl } = useCart();
	const whatsapp = checkoutUrl ?? buildWhatsAppOrderUrl();

	function openHelp(topic) {
		setSection(topic);
		dialog.current.showModal();
	}

	return (
		<>
			<main
				className="contact-wall"
				id="main-content"
				aria-labelledby="contact-title"
			>
				<div className="contact-sign" data-ready={signReady}>
					<img className="contact-seated-bavo" src={seatedBavo} alt="" width="238" height="502" draggable="false" />
					<h1 id="contact-title">
						Say <em>hello.</em>
					</h1>
					<div className="contact-channels">
						<a
							href={whatsapp}
							target="_blank"
							rel="noreferrer"
							aria-label="Message Bavo on WhatsApp at +34 666 61 10 91"
						>
							<WhatsappIcon /> +34 666 61 10 91
						</a>
						<a href="mailto:hello@bavobakes.com">
							<MailIcon /> hello@bavobakes.com
						</a>
					</div>
					<a
						className="contact-instagram"
						href="https://instagram.com/bavobakes"
						target="_blank"
						rel="noreferrer"
						aria-label="Bavo Bakes on Instagram"
					>
						<InstagramIcon /> @bavobakes
					</a>
					<div className="contact-facts">
						<span>
							<MapPinIcon /> Les Corts, Barcelona
						</span>
						<span>
							<ClockIcon /> Usually within 24 hours
						</span>
					</div>
					<div className="contact-help">
						<button
							type="button"
							aria-haspopup="dialog"
							onClick={() => openHelp("order")}
						>
							How to order <span aria-hidden="true">↗</span>
						</button>
						<button
							type="button"
							aria-haspopup="dialog"
							onClick={() => openHelp("faq")}
						>
							FAQs <span aria-hidden="true">↗</span>
						</button>
					</div>
				</div>
			</main>
			<Footer storefront />
			<dialog
				ref={dialog}
				className="contact-dialog"
				aria-labelledby="contact-help-title"
				closedby="any"
			>
				<div className="contact-dialog-body">
					<div className="contact-dialog-head">
						<h2 id="contact-help-title">
							{section === "faq"
								? "Frequently asked questions"
								: "How to order"}
						</h2>
						<button
							type="button"
							aria-label="Close"
							onClick={() => dialog.current.close()}
						>
							×
						</button>
					</div>
					{section === "faq" ? (
						FAQS.map(({ question, answer }) => (
							<details key={question}>
								<summary>{question}</summary>
								<p>{answer}</p>
							</details>
						))
					) : (
						<>
							<p>
								Send us a message on WhatsApp with your order details, and we’ll
								confirm your pickup or delivery time.
							</p>
							<a href={whatsapp} target="_blank" rel="noreferrer">
								Message us on WhatsApp ↗
							</a>
							<p>
								You can also <a href="mailto:hello@bavobakes.com">email us</a>{" "}
								or{" "}
								<a
									href="https://instagram.com/bavobakes"
									target="_blank"
									rel="noreferrer"
								>
									DM us on Instagram
								</a>
								.
							</p>
						</>
					)}
				</div>
			</dialog>
		</>
	);
}
