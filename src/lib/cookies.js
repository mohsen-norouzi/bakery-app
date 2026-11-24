/**
 * Every cookie is also baked in a vegan version at the same price. Anything
 * that can't be is marked `vegan: false`.
 */
export const COOKIES = [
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

export const ALL_PRODUCTS = COOKIES;

/** Whether this product can be ordered vegan. */
export function hasVeganOption(name) {
	return ALL_PRODUCTS.find((cookie) => cookie.name === name)?.vegan !== false;
}
