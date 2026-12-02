/** Render the existing photo on a constant circular footprint, retaining the
 * full crust rather than chopping its uneven perimeter with a circular crop.
 * The original asset is never rewritten. This runs once, not in the animation.
 */
export function drawCookieDisc(canvas, image, clip, disc) {
	const context = canvas.getContext("2d");
	if (!context) return;
	const size = 1280;
	canvas.width = size;
	canvas.height = size;
	const center = size / 2;
	const radius = size / 2;
	const points = clip.points
		.split(" ")
		.map((point) => point.split(",").map(Number));
	context.clearRect(0, 0, size, size);
	context.imageSmoothingEnabled = true;
	context.imageSmoothingQuality = "high";
	context.save();
	context.beginPath();
	context.arc(center, center, radius, 0, Math.PI * 2);
	context.clip();
	for (let i = 0; i < points.length; i++) {
		const [sx1, sy1] = [points[i][0] - disc.cx, points[i][1] - disc.cy];
		const next = points[(i + 1) % points.length];
		const [sx2, sy2] = [next[0] - disc.cx, next[1] - disc.cy];
		const a1 = Math.atan2(sy1, sx1),
			a2 = Math.atan2(sy2, sx2);
		const dx1 = Math.cos(a1) * radius,
			dy1 = Math.sin(a1) * radius;
		const dx2 = Math.cos(a2) * radius,
			dy2 = Math.sin(a2) * radius;
		const determinant = sx1 * sy2 - sx2 * sy1;
		if (Math.abs(determinant) < 0.001) continue;
		const a = (dx1 * sy2 - dx2 * sy1) / determinant;
		const b = (dy1 * sy2 - dy2 * sy1) / determinant;
		const c = (dx2 * sx1 - dx1 * sx2) / determinant;
		const d = (dy2 * sx1 - dy1 * sx2) / determinant;
		context.save();
		// Overlap neighbours by one pixel to avoid anti-aliased radial seams.
		const overlap = 0.002;
		context.beginPath();
		context.moveTo(center, center);
		context.lineTo(
			center + Math.cos(a1 - overlap) * (radius + 2),
			center + Math.sin(a1 - overlap) * (radius + 2),
		);
		context.lineTo(
			center + Math.cos(a2 + overlap) * (radius + 2),
			center + Math.sin(a2 + overlap) * (radius + 2),
		);
		context.closePath();
		context.clip();
		context.setTransform(
			a,
			b,
			c,
			d,
			center - a * disc.cx - c * disc.cy,
			center - b * disc.cx - d * disc.cy,
		);
		context.drawImage(image, 0, 0);
		context.restore();
	}
	context.restore();
}
