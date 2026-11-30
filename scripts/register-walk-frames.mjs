// Measure the generated sheet. Runtime SVG viewBoxes register palms and soles;
// the source bitmap is kept unchanged, including its genuine alpha channel.
import fs from "node:fs/promises";
import sharp from "sharp";

const { data, info } = await sharp("public/img/rolling/girl-push-walk-v1.png")
	.ensureAlpha()
	.raw()
	.toBuffer({ resolveWithObject: true });
const frames = [];
for (let n = 0; n < 8; n++) {
	const x0 = Math.round(((n % 4) * info.width) / 4),
		x1 = Math.round((((n % 4) + 1) * info.width) / 4);
	const y0 = Math.round((Math.floor(n / 4) * info.height) / 2),
		y1 = Math.round(((Math.floor(n / 4) + 1) * info.height) / 2);
	let minX = x1,
		minY = y1,
		maxX = x0,
		maxY = y0;
	for (let y = y0; y < y1; y++)
		for (let x = x0; x < x1; x++)
			if (data[(y * info.width + x) * 4 + 3] > 80) {
				minX = Math.min(minX, x);
				maxX = Math.max(maxX, x);
				minY = Math.min(minY, y);
				maxY = Math.max(maxY, y);
			}
	const palmRows = [];
	for (let y = minY; y < y0 + (y1 - y0) * 0.5; y++)
		for (let x = minX; x <= minX + 4; x++)
			if (data[(y * info.width + x) * 4 + 3] > 180) palmRows.push(y);
	palmRows.sort((a, b) => a - b);
	const palmY = palmRows[Math.floor(palmRows.length / 2)];
	const baseline = maxY + 1;
	const scale = 300 / (baseline - palmY);
	const footXs = [];
	for (let y = maxY - 3; y <= maxY; y++)
		for (let x = minX; x <= maxX; x++)
			if (data[(y * info.width + x) * 4 + 3] > 180) footXs.push(x);
	const footX = footXs.reduce((a, b) => a + b, 0) / footXs.length;
	frames.push({
		cell: [x0, y0, x1 - x0, y1 - y0],
		viewBox: [
			minX - 6 / scale,
			baseline - 400 / scale,
			520 / scale,
			400 / scale,
		]
			.map((v) => +v.toFixed(4))
			.join(" "),
		contactX: +((footX - minX) * scale + 6).toFixed(4),
		sourceBaseline: baseline,
		sourcePalm: [minX, palmY],
		scale,
	});
	console.log(n, {
		bounds: [minX - x0, minY - y0, maxX - x0, maxY - y0],
		palm: [minX - x0, palmY - y0],
		footX: footX - x0,
		canonicalFoot: frames[n].contactX,
	});
}
await fs.writeFile(
	"src/lib/girlWalkFrames.json",
	`${JSON.stringify(
		{
			src: "/img/rolling/girl-push-walk-v1.png",
			width: info.width,
			height: info.height,
			frames,
		},
		null,
		2,
	)}\n`,
);
