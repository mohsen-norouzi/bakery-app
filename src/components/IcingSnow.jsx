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
	const duration = 19 + Math.random() * 23;
	return shuffledColumns(6).map((column, row) => {
		const phase = (row + Math.random()) / 6;
		return {
			left: `${(column + Math.random()) / 6 * 100}%`,
			"--size": 10 + Math.random() * 15,
			"--turn": `${Math.random() * 360}deg`,
			"--sway": `${(Math.random() - .5) * 34}px`,
			"--flake-opacity": .46 + Math.random() * .43,
			"--reveal-delay": `${Math.random() * 850}ms`,
			"--still-y": `${phase * 100}%`,
			"--duration": `${duration}s`,
			"--head-start": `${-phase * duration}s`,
		};
	});
}

export default function IcingSnow() {
	const field = useRef(null);
	const [flakes, setFlakes] = useState([]);
	useEffect(() => {
		const wall = field.current;
		let disposed = false;
		let observer;
		let visibleCount = 0;
		const pool = [];
		function fitWall() {
			const { width, height } = wall.getBoundingClientRect();
			if (!width || !height) return;
			// A long review wall needs a longer fall and more flakes in flight.
			const heightRatio = height / 700;
			const layers = width <= 600 ? 3 : width <= 900 ? 5 : 7;
			const count = 6 * Math.max(2, Math.round(layers * heightRatio));
			wall.style.setProperty("--fall-scale", heightRatio);
			if (count === visibleCount) return;
			while (pool.length < count) pool.push(...makeLayer());
			visibleCount = count;
			setFlakes(pool.slice(0, count));
		}
		const image = new Image();
		image.src = crystal;
		image.decode().then(() => {
			if (disposed) return;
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
			{flakes.map((style, index) => <span key={index} style={style} />)}
		</div>
	);
}
