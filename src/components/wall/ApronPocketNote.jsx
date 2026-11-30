import { NOTES } from "../../lib/notes";
import { HeartIcon } from "../icons";
import Stars from "./Stars";

export default function ApronPocketNote({ item }) {
	if (item.kind === "image") {
		return (
			<aside className="apron-note apron-thanks">
				<HeartIcon />
				<p>{NOTES[item.note].alt}</p>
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
