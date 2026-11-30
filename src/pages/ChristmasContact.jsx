import { useRef, useState } from "react";
import seatedBavo from "../assets/christmas/bavo-seated.webp";
import { FAQS } from "../components/FaqSection";
import Footer from "../components/Footer";
import IcingSnow from "../components/IcingSnow";
import {
	ClockIcon,
	InstagramIcon,
	MailIcon,
	MapPinIcon,
	WhatsappIcon,
} from "../components/icons";
import { useCart } from "../context/CartContext";
import { buildWhatsAppOrderUrl } from "../lib/whatsapp";

export default function ChristmasContact() {
	const dialog = useRef(null);
	const backdropPress = useRef(false);
	const [section, setSection] = useState("order");
	const { checkoutUrl } = useCart();
	const whatsapp = checkoutUrl ?? buildWhatsAppOrderUrl();

	function openHelp(topic) {
		setSection(topic);
		const panel = dialog.current;
		panel.showModal();
		// Establish the transparent starting frame when the native dialog enters the top layer.
		panel.getBoundingClientRect();
		panel.dataset.visible = "";
	}

	function closeHelp() {
		const panel = dialog.current;
		if (!panel.open || !panel.hasAttribute("data-visible")) return;
		delete panel.dataset.visible;
		const fade = panel.getAnimations().find(animation => animation.transitionProperty === "opacity");
		function finish() {
			if (panel.open && !panel.hasAttribute("data-visible")) panel.close();
		}
		if (fade) fade.finished.then(finish, finish);
		else finish();
	}

	return (
		<>
			<main
				className="contact-wall"
				id="main-content"
				aria-labelledby="contact-title"
			>
				<IcingSnow />
				<div className="contact-hanging">
					<div className="contact-sign">
						<span className="contact-seated-bavo" aria-hidden="true">
							<img src={seatedBavo} alt="" width="238" height="502" draggable="false" />
							<svg className="contact-blink-art" viewBox="0 0 238 502" focusable="false">
								<defs>
									<radialGradient id="bavo-lid-wash">
										<stop offset="66%" stopColor="#f4d1af" />
										<stop offset="100%" stopColor="#f4d1af" stopOpacity="0" />
									</radialGradient>
									<g id="bavo-closed-eye">
										<ellipse rx="12" ry="15" fill="url(#bavo-lid-wash)" />
										<path d="M-5 1 Q0 5 5 1" fill="none" stroke="#442815" strokeWidth="2.7" strokeLinecap="round" />
									</g>
								</defs>
								<g transform="translate(63 112) rotate(16)"><use className="contact-lid" href="#bavo-closed-eye" /></g>
								<g transform="translate(108 125) rotate(16)"><use className="contact-lid" href="#bavo-closed-eye" /></g>
							</svg>
						</span>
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
					</div>
					<section className="contact-companion" aria-label="Bakery information">
						<span className="contact-rivets" aria-hidden="true" />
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
					</section>
				</div>
			</main>
			<Footer storefront />
			<dialog
				ref={dialog}
				className="contact-dialog"
				aria-labelledby="contact-help-title"
				closedby="closerequest"
				onCancel={event => { event.preventDefault(); closeHelp(); }}
				onPointerDown={event => { backdropPress.current = event.target === event.currentTarget; }}
				onClick={event => {
					if (backdropPress.current && event.target === event.currentTarget) closeHelp();
					backdropPress.current = false;
				}}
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
								onClick={closeHelp}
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
