import { ALL_PRODUCTS } from "./cookies.js";

const COOKIE_IMAGES = Object.fromEntries(
	ALL_PRODUCTS.filter((cookie) => cookie.image).map((cookie) => [
		cookie.name,
		cookie.cutout ?? cookie.image,
	]),
);

/**
 * `image` is a filename in /public/img/cookies. Give it an extension to use
 * that file as-is; without one it falls back to .webp, which is what most of
 * the shots are saved as.
 */
export function getCookieImageSrc(name) {
	const filename = COOKIE_IMAGES[name];
	if (!filename) return null;
	if (filename.startsWith("/")) return filename;

	const file = filename.includes(".") ? filename : `${filename}.webp`;
	return `/img/cookies/${file}`;
}

export function getCookieThumbnail(cookie) {
	return cookie.thumbnail ?? `/img/rolling/thumb-${cookie.image}.webp`;
}

export function getRollingPhoto(cookie) {
	if (cookie.cutout) return cookie.cutout;
	return cookie.shape === "slab" ? "/img/rolling/brownie-cutout.webp" : `/img/rolling/disc-${cookie.image}.webp`;
}

const openingPhotoWidths = { "red-velvet": 1075, "triple-chocolate": 1100, "brownie-cookie": 906 };

export function getRollingPhotoSrcSet(cookie) {
	const originalWidth = openingPhotoWidths[cookie.image];
	if (!cookie.cutout || !originalWidth) return undefined;
	const prefix = `/img/christmas/${cookie.image}`;
	return `${prefix}-384.webp 384w, ${prefix}-768.webp 768w, ${cookie.cutout} ${originalWidth}w`;
}
