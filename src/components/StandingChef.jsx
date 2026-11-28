export default function StandingChef({ speech }) {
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
				{speech && (
					<span key={speech} className="chef-expression">
						<span className="chef-speaking-brows" />
						<span className="chef-speaking-mouth" />
					</span>
				)}
				<span className="chef-eye chef-eye-left" />
				<span className="chef-eye chef-eye-right" />
			</div>
		</div>
	);
}
