// Switch to "everyday" to restore the regular menu and its original photos.
export const ACTIVE_COLLECTION = "christmas";

/**
 * Every cookie is also baked in a vegan version at the same price. Anything
 * that can't be is marked `vegan: false`.
 */
const everydayCookies = [
	{
		name: "Sea Salt Chocolate Chip",
		description: "Classic chocolate chip, finished with sea salt.",
		badge: "Best Seller",
		image: "sea-salt-chocolate-chip",
		price: 3.8,
	},
	{
		name: "Cardamom & Pistachio",
		description:
			"Fragrant cardamom with pistachio, saffron, and white chocolate.",
		badge: "Popular",
		image: "cardamom-pistachio",
		price: 4.5,
	},
	{
		name: "Hazelnut + Chocolate",
		description:
			"Toasted hazelnuts with chunks of dark chocolate and sea salt.",
		badge: "New",
		image: "hazelnut-chocolate",
		price: 4,
	},
	{
		name: "Fudgy Brownie",
		description: "Dense and fudgy, with a crackly top and chocolate chips.",
		badge: "New",
		image: "brownie",
		kind: "brownie",
		shape: "slab",
		price: 3.5,
		vegan: false,
	},
	{
		name: "Chocolate Chip",
		description: "Classic, soft, and loaded with chocolate.",
		image: "chocolate-chip",
		price: 3.8,
	},
	{
		name: "Triple Chocolate",
		description: "Rich cocoa dough with triple the chocolate.",
		image: "triple-chocolate",
		price: 3.8,
	},
	{
		name: "Raisin Cookie",
		description: "Chewy cookies packed with sweet raisins.",
		image: "raisin",
		price: 4,
	},
];

const everyday = Object.fromEntries(everydayCookies.map((cookie) => [cookie.image, cookie]));
const christmasCookies = [
	everyday["sea-salt-chocolate-chip"],
	{
		name: "Red Velvet",
		image: "red-velvet",
		description: "A red velvet cookie filled with cheesecake cream, finished with an icing snowflake.",
		bakerLine: ["See the snowflake?", "There’s cheesecake cream inside."],
		price: 4,
	},
	{
		name: "Ginger Cookie",
		image: "ginger",
		description: "A ginger cookie with a drizzle of icing and a little holly decoration.",
		bakerLine: ["Ginger and icing.", "I’d put the kettle on for this one."],
		price: 3.8,
	},
	everyday["triple-chocolate"],
	everyday.raisin,
	{
		name: "Brownie Cookie",
		image: "brownie-cookie",
		cutout: new URL("../assets/christmas/brownie-cookie.webp", import.meta.url).pathname,
		thumbnail: new URL("../assets/christmas/thumb-brownie-cookie.webp", import.meta.url).pathname,
		price: 4,
		description: "A fudgy brownie cookie filled with cheesecake cream and topped with a little Christmas tree.",
		bakerLine: ["A little tree on top,", "cheesecake cream inside."],
	},
].map((cookie) => ({
	cutout: `/img/christmas/${cookie.image}.webp`,
	thumbnail: `/img/christmas/thumb-${cookie.image}.webp`,
	...cookie,
}));

const christmas = ACTIVE_COLLECTION === "christmas";
export const COOKIES = christmas ? [...christmasCookies, everyday.brownie] : everydayCookies;

// Keep both collections available for product lookups, preferring the active photos.
const [featured, other] = christmas ? [christmasCookies, everydayCookies] : [everydayCookies, christmasCookies];
export const ALL_PRODUCTS = [
	...featured,
	...other.filter((cookie) => !featured.some((item) => item.image === cookie.image)),
];

/** Whether this product can be ordered vegan. */
export function hasVeganOption(name) {
	return ALL_PRODUCTS.find((cookie) => cookie.name === name)?.vegan !== false;
}
