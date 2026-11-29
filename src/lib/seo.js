import { getCookieImageSrc } from "./cookieImages";
import { ACTIVE_COLLECTION, COOKIES } from "./cookies";
import { getFlavorPrice } from "./pricing";

export const SITE_URL = "https://www.bavobakes.com";

export const SITE = {
	name: "Bavo Bakes",
	tagline: "Homemade Cookies, Made with Love in Barcelona",
	description:
		"Handmade cookies baked fresh to order in Barcelona. Small batches, real ingredients, beautifully wrapped. Delivery and pickup available.",
	locale: "en",
	themeColor: "#522c09",
	ogImage: "/img/og-image.png",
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
	"/old": {
		title: "Previous Homepage | Bavo Bakes",
		description: SITE.description,
		robots: "noindex, follow",
	},
	"/": {
		title: "Homemade Cookies in Barcelona | Bavo Bakes",
		description:
			"Handmade cookies baked fresh to order in Barcelona. Small batches, real ingredients, beautifully wrapped. Delivery and pickup available.",
	},
	"/order": {
		title: "Build Your Cookie Box | Bavo Bakes",
		description:
			"Choose a box of 4, 6 or 12 handmade cookies and fill it with your favourite classic and vegan flavours.",
	},
	"/cookies": {
		title: "Cookies | Bavo Bakes",
		description: ACTIVE_COLLECTION === "christmas"
			? "Explore our Christmas cookies alongside everyday favourites and the original Fudgy Brownie. Baked fresh to order in Barcelona, with delivery and pickup available."
			: "Explore our handmade cookies and fudgy brownies. Baked fresh to order in Barcelona, with delivery and pickup available.",
	},
	"/about": {
		title: "About Us | Bavo Bakes",
		description:
			"Learn about Bavo Bakes — a small Barcelona bakery making homemade cookies with real ingredients, baked fresh in small batches.",
	},
	"/feedback": {
		title: "Customer Feedback | Bavo Bakes",
		description:
			"Read what cookie lovers across Europe say about Bavo Bakes — handmade cookies baked fresh to order in Barcelona.",
	},
	"/contact": {
		title: "Contact & Order | Bavo Bakes",
		description:
			"Order cookies on WhatsApp, ask about delivery across Barcelona, or get in touch. We're happy to help you find your perfect box.",
	},
	"/privacy": {
		title: "Privacy Policy | Bavo Bakes",
		description:
			"How Bavo Bakes collects and uses personal information when you contact us or order homemade cookies in Barcelona.",
	},
	"/terms": {
		title: "Terms & Conditions | Bavo Bakes",
		description:
			"Order, delivery, pickup, and product terms for Bavo Bakes homemade cookies in Barcelona.",
	},
};

const NOT_FOUND = {
	title: "Page Not Found | Bavo Bakes",
	description:
		"That page doesn't exist. Browse homemade cookies from Bavo Bakes in Barcelona.",
	robots: "noindex, follow",
};

export function getPageSeo(pathname) {
	const page = PAGES[pathname];

	if (!page) {
		return {
			title: NOT_FOUND.title,
			description: NOT_FOUND.description,
			canonical: SITE_URL,
			ogImage: `${SITE_URL}${SITE.ogImage}`,
			robots: NOT_FOUND.robots,
		};
	}

	return {
		title: page.title,
		description: page.description,
		canonical: `${SITE_URL}${pathname === "/" ? "" : pathname}`,
		ogImage: `${SITE_URL}${SITE.ogImage}`,
		robots: page.robots ?? "index, follow",
	};
}

export function getBakeryJsonLd(origin = SITE_URL) {
	return {
		"@context": "https://schema.org",
		"@type": "Bakery",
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
					url: `${origin}/cookies`,
				},
			};
		}),
	};
}
