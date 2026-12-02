import { storefrontTheme } from "../lib/storefrontTheme";
import { CHRISTMAS_TESTIMONIALS, TESTIMONIALS, WALL_STATS } from "../lib/testimonials";
import DashedRule from "./DashedRule";
import ApronPocketNote from "./wall/ApronPocketNote";
import { NOTES } from "../lib/notes";
import StatsBar from "./wall/StatsBar";
import TestimonialCard from "./wall/TestimonialCard";
import Wall from "./wall/Wall";
import WallIntro from "./wall/WallIntro";
import WallItem from "./wall/WallItem";

const christmas = storefrontTheme === "christmas";
// A shuffled order shared by the initial HTML and React, even when scripts arrive late.
const paperDelays = CHRISTMAS_TESTIMONIALS.map((_, index) =>
	Math.round(((index * 0.61803398875) % 1) * 800),
);

/**
 * The whole feedback wall: the intro, the notes, and the tally. Quotes come
 * from data/feedbacks.json; paper, tilt, and the thank-you scrap are filled
 * in automatically. How each note looks comes from lib/notes.
 */
function FeedbackWall() {
	return (
		<section
			className="feedback-wall relative overflow-hidden bg-cream pb-24"
			data-theme={christmas ? "christmas" : "classic"}
		>
			<div className="feedback-wall-intro relative z-10 mx-auto max-w-7xl px-5 pt-14 pb-10 sm:px-8">
				<WallIntro simple={christmas} />
			</div>

			{!christmas && (
				<div className="relative z-10 mx-auto mb-14 max-w-6xl px-5 sm:px-8">
					<DashedRule />
				</div>
			)}

			{christmas ? (
				<div className="apron-note-grid relative z-10">
					{CHRISTMAS_TESTIMONIALS.map((item, index) => (
						<ApronPocketNote key={item.id} item={item} riseDelay={paperDelays[index]} />
					))}
				</div>
			) : (
				<div className="feedback-wall-notes relative z-10">
					<Wall>
						{TESTIMONIALS.map((item) => (
							<WallItem key={item.id} rotate={item.rotate} className="feedback-wall-note">
								{item.kind === "image" ? (
									<aside className="classic-thanks" aria-label="A note from Bavo" style={{ aspectRatio: NOTES[item.note].ratio }}>
										<img src={NOTES[item.note].src} alt="" loading="lazy" />
										<p>{NOTES[item.note].alt}</p>
									</aside>
								) : (
									<TestimonialCard {...item} />
								)}
							</WallItem>
						))}
					</Wall>
				</div>
			)}

			{!christmas && (
				<div className="relative z-10 mx-auto mt-16 max-w-6xl px-5 sm:px-8">
					<DashedRule />
				</div>
			)}

			<div className="feedback-wall-stats relative z-10 mx-auto mt-14 max-w-2xl px-5 sm:px-8">
				<StatsBar stats={WALL_STATS} slips={christmas} />
			</div>
		</section>
	);
}

export default FeedbackWall;
