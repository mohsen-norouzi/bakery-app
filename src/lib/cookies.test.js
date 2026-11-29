import assert from "node:assert/strict";
import test from "node:test";
import { ACTIVE_COLLECTION, ALL_PRODUCTS, COOKIES } from "./cookies.js";
import { getQuote } from "./pricing.js";

test("the full everyday collection is retained between seasons", () => {
	const names = ALL_PRODUCTS.map((product) => product.name);
	for (const name of ["Sea Salt Chocolate Chip", "Cardamom & Pistachio", "Hazelnut + Chocolate",
		"Fudgy Brownie", "Chocolate Chip", "Triple Chocolate", "Raisin Cookie"]) {
		assert.ok(names.includes(name), name);
	}
	assert.equal(new Set(names).size, names.length);
});

test("the Christmas menu offers the six seasonal cookies and the original brownie", {
	skip: ACTIVE_COLLECTION !== "christmas",
}, () => {
	assert.deepEqual(COOKIES.map((item) => item.name).sort(), [
		"Brownie Cookie", "Fudgy Brownie", "Ginger Cookie", "Raisin Cookie",
		"Red Velvet", "Sea Salt Chocolate Chip", "Triple Chocolate",
	]);
});

test("the Christmas Brownie Cookie and the original brownie can be ordered together", {
	skip: ACTIVE_COLLECTION !== "christmas",
}, () => {
	const slab = COOKIES.find((item) => item.name === "Fudgy Brownie");
	const cookie = COOKIES.find((item) => item.name === "Brownie Cookie");
	assert.equal(slab.kind, "brownie");
	assert.equal(slab.vegan, false);
	assert.equal(slab.price, 3.5);
	assert.notEqual(cookie.vegan, false);
	assert.equal(cookie.price, 4);
	assert.match(cookie.description, /cheesecake cream/);
	const quote = getQuote([{ name: slab.name, quantity: 2 }, { name: cookie.name, quantity: 2, vegan: true }]);
	assert.equal(quote.cookieCount, 2);
	assert.equal(quote.brownieCount, 2);
	assert.equal(quote.total, 14.5);
});
