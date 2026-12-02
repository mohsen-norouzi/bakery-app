import { getCookieImageSrc } from "./cookieImages.js";
import { COOKIES } from "./cookies.js";
import { getFlavorPrice } from "./pricing.js";

export const SITE_URL = "https://www.bavobakes.com";

export const SITE = {
	name: "Bavo Bakes",
	description:
		"I bake cookies and brownies to order in Barcelona. Build a box with classic and vegan options for local delivery or pickup in Les Corts.",
	locale: "en",
	ogImage: "/img/christmas-cookie-wreath.jpg",
	email: "hello@bavobakes.com",
	phone: "+34666611091",
	city: "Barcelona",
	country: "ES",
};

const COOKIE_PRODUCTS = COOKIES.map((cookie) => ({
	name: cookie.name,
	description: cookie.description,
	price: getFlavorPrice(cookie.name),
	available: cookie.available !== false,
}));

const PAGES = {
	"/": {
		title: "Homemade Cookies in Barcelona | Bavo Bakes",
		description: SITE.description,
	},
	"/feedback": {
		title: "Cookie Reviews | Bavo Bakes Barcelona",
		description:
			"Read customer reviews of my homemade cookies and brownies, from the sea salt chocolate chip to the fudgy brownie.",
	},
	"/contact": {
		title: "Contact & Cookie Orders | Bavo Bakes Barcelona",
		description:
			"Message me on WhatsApp or email to order cookies, arrange pickup in Les Corts, or ask about delivery in Barcelona.",
	},
};

const NOT_FOUND = {
	title: "Page Not Found | Bavo Bakes",
	description:
		"That page doesn't exist. Browse homemade cookies from Bavo Bakes in Barcelona.",
	robots: "noindex, follow",
};

export function getPageSeo(pathname) {
	const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
	const page = Object.hasOwn(PAGES, path) ? PAGES[path] : NOT_FOUND;
	const canonical = SITE_URL + path;
	const image = SITE_URL + SITE.ogImage;
	const imageAlt = "Iced Christmas cookies and a red ribbon form a wreath around the Bavo Bakes logo on green velvet.";
	const names = {
		description: page.description,
		robots: page.robots ?? "index, follow, max-image-preview:large",
		"twitter:card": "summary_large_image",
		"twitter:title": page.title,
		"twitter:description": page.description,
		"twitter:image": image,
		"twitter:image:alt": imageAlt,
	};
	const properties = {
		"og:type": "website",
		"og:site_name": SITE.name,
		"og:locale": `${SITE.locale}_ES`,
		"og:url": canonical,
		"og:title": page.title,
		"og:description": page.description,
		"og:image": image,
		"og:image:secure_url": image,
		"og:image:type": "image/jpeg",
		"og:image:width": "1200",
		"og:image:height": "630",
		"og:image:alt": imageAlt,
	};
	return {
		title: page.title,
		canonical,
		meta: [
			...Object.entries(names).map(([name, content]) => ({ name, content })),
			...Object.entries(properties).map(([property, content]) => ({ property, content })),
		],
		schemas: {
			"bakery-jsonld": page === NOT_FOUND ? null : getBakeryJsonLd(),
			"website-jsonld": path === "/" ? {
				"@context": "https://schema.org",
				"@type": "WebSite",
				name: SITE.name,
				url: canonical,
				publisher: { "@id": SITE_URL + "/#bakery" },
			} : null,
			"products-jsonld": path === "/" ? getCookieProductsJsonLd() : null,
		},
	};
}

export function getBakeryJsonLd(origin = SITE_URL) {
	return {
		"@context": "https://schema.org",
		"@type": "Bakery",
		"@id": origin + "/#bakery",
		name: SITE.name,
		description: SITE.description,
		url: origin,
		image: `${origin}${SITE.ogImage}`,
		email: SITE.email,
		telephone: SITE.phone,
		address: {
			"@type": "PostalAddress",
			addressLocality: SITE.city,
			addressCountry: SITE.country,
		},
		sameAs: [
			"https://instagram.com/bavobakes",
			`https://wa.me/${SITE.phone.replace(/\D/g, "")}`,
		],
	};
}

export function getCookieProductsJsonLd(origin = SITE_URL) {
	return {
		"@context": "https://schema.org",
		"@graph": COOKIE_PRODUCTS.map((cookie) => {
			const imageSrc = getCookieImageSrc(cookie.name) ?? SITE.ogImage;

			return {
				"@type": "Product",
				name: cookie.name,
				description: cookie.description,
				image: `${origin}${imageSrc}`,
				brand: {
					"@type": "Brand",
					name: SITE.name,
				},
				offers: {
					"@type": "Offer",
					priceCurrency: "EUR",
					price: cookie.price.toFixed(2),
					availability: cookie.available
						? "https://schema.org/InStock"
						: "https://schema.org/PreOrder",
					url: `${origin}/`,
				},
			};
		}),
	};
}
