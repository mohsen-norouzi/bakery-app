import portrait from "../../assets/christmas/note-bavo-portrait.webp";
import signature from "../../assets/christmas/note-bavo-signature.webp";
import { NOTES } from "../../lib/notes";
import { HeartIcon } from "../icons";
import Stars from "./Stars";

export default function ApronPocketNote({ item }) {
	if (item.kind === "image") {
		return (
			<aside className="apron-note apron-thanks" aria-label="A note from Bavo">
				<HeartIcon />
				<p>{NOTES[item.note].alt}</p>
				<img className="apron-thanks-signature" src={signature} alt="Bavo" />
				<img className="apron-thanks-portrait" src={portrait} alt="" />
			</aside>
		);
	}

	return (
		<figure className="apron-note">
			<Stars rating={item.rating} />
			<blockquote>{item.quote}</blockquote>
			<figcaption>
				<em>{item.name}</em>
				{item.city && <> · {item.city}</>}
			</figcaption>
		</figure>
	);
}
