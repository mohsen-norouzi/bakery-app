import { useState } from "react";

// Distribute even the first few flakes across the wall so the smaller phone set covers it too.
const crystals = Array.from({ length: 42 }, (_, index) => {
	const duration = 24 + ((index * 7) % 17);
	const phase = (index * Math.SQRT2) % 1;
	return (
		<span
			key={index}
			style={{
				left: `${(58 + index * 61.8034) % 100}%`,
				"--size": 10 + ((index * 7) % 16),
				"--turn": `${(index * 137.5) % 360}deg`,
				"--sway": `${(index % 2 ? -1 : 1) * (7 + (index % 9))}px`,
				"--flake-opacity": 0.54 + (index % 6) * 0.075,
				"--entry-delay": `${phase * duration}s`,
				animationDuration: `${duration}s`,
			}}
		/>
	);
});

export default function IcingSnow() {
	// Start reduced-motion visits with settled crystals. Later preference changes simply pause or resume.
	const [stillStart] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
	return <div className="icing-snow" data-still-start={stillStart || undefined} aria-hidden="true">{crystals}</div>;
}
