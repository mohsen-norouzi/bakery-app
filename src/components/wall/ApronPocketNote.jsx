import portrait from "../../assets/christmas/note-bavo-portrait.webp";
import signature from "../../assets/christmas/note-bavo-signature.webp";
import { NOTES } from "../../lib/notes";
import { HeartIcon } from "../icons";
import Stars from "./Stars";

export default function ApronPocketNote({ item, riseDelay }) {
	const fromBavo = item.kind === "image";
	return (
		<div
			className={fromBavo ? "apron-note apron-thanks" : "apron-note"}
			style={{ "--paper-delay": `${riseDelay}ms` }}
		>
			<div className="apron-paper-window">
				{fromBavo ? (
					<aside className="apron-paper" aria-label="A note from Bavo">
						<HeartIcon />
						<p>{NOTES[item.note].alt}</p>
						<img className="apron-thanks-signature" src={signature} width="56" height="31" alt="Bavo" />
						<img className="apron-thanks-portrait" src={portrait} width="94" height="76" alt="" />
					</aside>
				) : (
					<figure className="apron-paper">
						<Stars rating={item.rating} />
						<blockquote>{item.quote}</blockquote>
						<figcaption>
							<em>{item.name}</em>
							{item.city && <> · {item.city}</>}
						</figcaption>
					</figure>
				)}
			</div>
		</div>
	);
}
