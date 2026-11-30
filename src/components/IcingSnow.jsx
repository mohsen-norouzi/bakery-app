import { useEffect, useState } from "react";
import crystal from "../assets/christmas/icing-crystal.png";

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
				"--reveal-delay": `${index * 45}ms`,
				"--still-y": `${phase * 100}%`,
				animationDuration: `${duration}s`,
			}}
		/>
	);
});

export default function IcingSnow() {
	const [ready, setReady] = useState(false);
	useEffect(() => {
		let mounted = true;
		const image = new Image();
		image.src = crystal;
		image.decode().then(() => {
			if (mounted) setReady(true);
		}, () => {});
		return () => { mounted = false; };
	}, []);
	return <div className="icing-snow" aria-hidden="true">{ready && crystals}</div>;
}
