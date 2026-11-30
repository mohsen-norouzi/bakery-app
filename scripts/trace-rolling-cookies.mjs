// Trace display clipping paths only. The original photographs remain unchanged.
import fs from "node:fs/promises";
import sharp from "sharp";

const photos = {
	"sea-salt-chocolate-chip": [620, 590, 565],
	"cardamom-pistachio": [650, 570, 530],
	"hazelnut-chocolate": [625, 580, 530],
	"chocolate-chip": [625, 580, 525],
	"triple-chocolate": [630, 580, 535],
	raisin: [645, 580, 535],
};
const clips = {};
for (const [name, [cx, cy, max]] of Object.entries(photos)) {
	const { data, info } = await sharp(`public/img/cookies/${name}.webp`)
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	const inside = (x, y) => {
		const i = (Math.round(y) * info.width + Math.round(x)) * 3;
		return data[i] - data[i + 2] > 90 || data[i] < 145;
	};
	const radii = [];
	for (let a = 0; a < 360; a++) {
		const angle = (a * Math.PI) / 180;
		let radius = 350;
		for (let r = max; r >= 350; r--) {
			let score = 0;
			for (let j = 0; j < 5; j++)
				if (
					inside(cx + (r - j) * Math.cos(angle), cy + (r - j) * Math.sin(angle))
				)
					score++;
			if (score >= 4) {
				radius = r - 1;
				break;
			}
		}
		radii.push(radius);
	}
	// Close narrow gaps caused by white-chocolate drizzle matching the backdrop.
	const nearby = (values, a, width) =>
		Array.from(
			{ length: width * 2 + 1 },
			(_, j) => values[(a + j - width + 360) % 360],
		);
	const expanded = radii.map((_, a) => Math.max(...nearby(radii, a, 9)));
	const closed = radii.map((_, a) => Math.min(...nearby(expanded, a, 9)));
	const points = closed.map((_, a) => {
		const r = nearby(closed, a, 2).reduce((sum, value) => sum + value, 0) / 5;
		const angle = (a * Math.PI) / 180;
		return [
			Math.round(cx + r * Math.cos(angle)),
			Math.round(cy + r * Math.sin(angle)),
		];
	});
	const xs = points.map((p) => p[0]),
		ys = points.map((p) => p[1]);
	const minX = Math.min(...xs),
		minY = Math.min(...ys),
		w = Math.max(...xs) - minX,
		h = Math.max(...ys) - minY;
	const size = Math.max(w, h) + 2;
	clips[name] = {
		viewBox: `${(minX + w / 2 - size / 2).toFixed(1)} ${(minY + h / 2 - size / 2).toFixed(1)} ${size} ${size}`,
		points: points.map((p) => p.join(",")).join(" "),
	};
}
await fs.writeFile(
	"src/lib/rollingCookieClips.json",
	`${JSON.stringify(clips, null, 2)}\n`,
);
