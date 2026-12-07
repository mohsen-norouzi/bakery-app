import { useEffect, useRef, useState } from "react";
import crystal from "../assets/christmas/icing-crystal.png";

function shuffledColumns(count) {
	const columns = Array.from({ length: count }, (_, index) => index);
	for (let index = count - 1; index > 0; index--) {
		const other = Math.floor(Math.random() * (index + 1));
		[columns[index], columns[other]] = [columns[other], columns[index]];
	}
	return columns;
}

function makeLayer() {
	const distance = 680 + Math.random() * 160;
	const duration = (19 + Math.random() * 23) * distance / 700;
	const flakes = shuffledColumns(6).map((column, row) => {
		const phase = (row + Math.random()) / 6;
		return {
			left: `${(column + Math.random()) / 6 * 100}%`,
			"--size": 10 + Math.random() * 15,
			"--turn": `${Math.random() * 360}deg`,
			"--sway": `${(Math.random() - .5) * 34}px`,
			"--flake-opacity": .46 + Math.random() * .43,
			"--reveal-delay": `${Math.random() * 850}ms`,
			"--still-y": `${phase * distance}px`,
			"--head-start": `${-phase * duration}s`,
		};
	});
	return { distance, duration, flakes };
}

function animationTime() {
	return document.timeline?.currentTime ?? performance.now();
}

function SnowBand({ layer, index, startedAt }) {
	// Newly exposed wall joins the original fall, even after a long visit elsewhere.
	const [elapsed] = useState(() => animationTime() - startedAt);
	return (
		<div className="icing-snow-band" style={{
			"--band-top": `${index * layer.distance - 32}px`,
			"--fall-distance": `${layer.distance}px`,
			"--duration": `${layer.duration}s`,
			"--elapsed": `${elapsed}ms`,
		}}>
			{layer.flakes.map((style, i) => <span key={i} style={style} />)}
		</div>
	);
}

export default function IcingSnow() {
	const field = useRef(null);
	const [snow, setSnow] = useState(null);
	useEffect(() => {
		const wall = field.current;
		let disposed = false;
		let observer;
		const image = new Image();
		image.src = crystal;
		image.decode().then(() => {
			if (disposed) return;
			const layers = Array.from({ length: 7 }, makeLayer);
			const startedAt = animationTime();
			function fitWall() {
				const { clientWidth: width, clientHeight: height } = wall;
				const layerCount = width <= 600 ? 3 : width <= 900 ? 5 : 7;
				setSnow({ layers, startedAt, layerCount, height });
			}
			fitWall();
			observer = new ResizeObserver(fitWall);
			observer.observe(wall);
		}, () => {});
		return () => {
			disposed = true;
			observer?.disconnect();
		};
	}, []);
	return (
		<div ref={field} className="icing-snow" aria-hidden="true">
			{snow?.layers.slice(0, snow.layerCount).map((layer, layerIndex) =>
				Array.from({ length: Math.ceil((snow.height + 32) / layer.distance) }, (_, index) =>
					<SnowBand key={`${layerIndex}-${index}`} layer={layer} index={index} startedAt={snow.startedAt} />
				)
			)}
		</div>
	);
}
