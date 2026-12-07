import christmasPresenting from "../assets/christmas/bavo-presenting.webp";
import christmasResting from "../assets/christmas/bavo-resting.webp";

function FacialFeatures({ speech }) {
	return (
		<>
			{speech && (
				<span key={speech} className="chef-expression">
					<span className="chef-speaking-brows" />
					<span className="chef-speaking-mouth" />
				</span>
			)}
			<span className="chef-eye chef-eye-left" />
			<span className="chef-eye chef-eye-right" />
		</>
	);
}

function ChristmasPose({ presenting = false, speech }) {
	const art = presenting ? christmasPresenting : christmasResting;
	return (
		<div
			className={presenting ? "chef-smile christmas-pose" : "chef-profile christmas-pose"}
			style={{ "--pose-art": `url("${art}")` }}
		>
			<img src={art} width="200" height="252" alt="" />
			<div className="chef-neck">
				<div className="chef-head-art" key={speech} data-line={speech}>
					{presenting && <FacialFeatures speech={speech} />}
				</div>
			</div>
		</div>
	);
}

export default function StandingChef({ speech, christmas }) {
	if (christmas) {
		return (
			<div className="rolling-chef" aria-hidden="true">
				<ChristmasPose />
				<ChristmasPose presenting speech={speech} />
			</div>
		);
	}
	return (
		<div className="rolling-chef" aria-hidden="true">
			<img
				className="chef-profile"
				src="/img/rolling/chef-hands-on-hips.webp"
				width="200"
				height="252"
				alt=""
			/>
			<div className="chef-smile">
				<img
					src="/img/rolling/chef-presenting.webp"
					width="200"
					height="252"
					alt=""
				/>
				<FacialFeatures speech={speech} />
			</div>
		</div>
	);
}
