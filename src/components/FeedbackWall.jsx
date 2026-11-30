import { useState } from "react";
import { storefrontTheme } from "../lib/storefrontTheme";
import { CHRISTMAS_TESTIMONIALS, TESTIMONIALS, WALL_STATS } from "../lib/testimonials";
import DashedRule from "./DashedRule";
import IcingSnow from "./IcingSnow";
import ApronPocketNote from "./wall/ApronPocketNote";
import NotePaper from "./wall/NotePaper";
import StatsBar from "./wall/StatsBar";
import TestimonialCard from "./wall/TestimonialCard";
import Wall from "./wall/Wall";
import WallIntro from "./wall/WallIntro";
import WallItem from "./wall/WallItem";
import "../pages/Feedback.christmas.css";

const christmas = storefrontTheme === "christmas";

function shufflePaperDelays() {
	const delays = CHRISTMAS_TESTIMONIALS.map((_, index) =>
		Math.round((index / Math.max(1, CHRISTMAS_TESTIMONIALS.length - 1)) * 800),
	);
	for (let index = delays.length - 1; index > 0; index--) {
		const other = Math.floor(Math.random() * (index + 1));
		[delays[index], delays[other]] = [delays[other], delays[index]];
	}
	return delays;
}

/**
 * The whole feedback wall: the intro, the notes, and the tally. Quotes come
 * from data/feedbacks.json; paper, tilt, and the thank-you scrap are filled
 * in automatically. How each note looks comes from lib/notes.
 */
function FeedbackWall() {
	const [paperDelays] = useState(() => christmas ? shufflePaperDelays() : []);
	return (
		<section
			className="feedback-wall relative overflow-hidden bg-cream pb-24"
			data-theme={christmas ? "christmas" : "classic"}
		>
			{christmas && <IcingSnow />}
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
									<NotePaper note={item.note} />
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
