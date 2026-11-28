import clips from "./rollingCookieClips.json";
import { artworkBounds, useTreatFlight } from "./useTreatFlight";

function orderFlightSource(scope, product, trigger) {
	const photo = scope.querySelector(`[data-order-photo="${product.image}"]`);
	if (!photo?.naturalWidth) return null;
	let source = photo;
	let origin = artworkBounds(photo);
	const clip = !product.cutout && clips[product.image];
	if (clip) {
		// Lift only the cookie from its catalogue photo, leaving the background
		// and scattered ingredients on the card.
		const [x, y, width, height] = clip.viewBox.split(" ").map(Number);
		const scale = origin.width / photo.naturalWidth;
		origin = {
			x: origin.x - origin.width / 2 + (x + width / 2) * scale,
			y: origin.y - origin.height / 2 + (y + height / 2) * scale,
			width: width * scale,
			height: height * scale,
		};
		source = document.createElement("canvas");
		source.width = Math.max(
			1,
			Math.ceil(origin.width * window.devicePixelRatio),
		);
		source.height = Math.max(
			1,
			Math.ceil(origin.height * window.devicePixelRatio),
		);
		const context = source.getContext("2d");
		if (!context) return null;
		context.scale(source.width / width, source.height / height);
		context.translate(-x, -y);
		context.clip(new Path2D(`M${clip.points}Z`));
		context.drawImage(photo, 0, 0);
	}

	// The sidebar can add a repeat while its catalogue photo is offscreen.
	if (trigger && (origin.y < 0 || origin.y > window.innerHeight)) {
		origin = artworkBounds(trigger, false, origin.width / origin.height);
	}
	return { source, origin };
}

export function useBoxPacking(rootRef) {
	return useTreatFlight(rootRef, orderFlightSource);
}
