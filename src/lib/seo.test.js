import assert from "node:assert/strict";
import test from "node:test";
import { COOKIES } from "./cookies.js";
import { getPageSeo, SITE_URL } from "./seo.js";

test("each published page identifies itself consistently to search and social crawlers", () => {
	const titles = new Set();
	const descriptions = new Set();
	for (const path of ["/", "/feedback", "/contact"]) {
		const page = getPageSeo(path);
		const tags = Object.fromEntries(page.meta.map(tag => [tag.property ?? tag.name, tag.content]));
		assert.equal(tags["og:title"], page.title);
		assert.equal(tags["twitter:title"], page.title);
		assert.equal(tags["og:description"], tags.description);
		assert.equal(tags["twitter:description"], tags.description);
		assert.equal(tags["og:url"], SITE_URL + path);
		assert.equal(page.canonical, tags["og:url"]);
		assert.match(tags.robots, /^index,/);
		assert.equal(page.schemas["bakery-jsonld"]["@type"], "Bakery");
		assert.deepEqual(getPageSeo(path.toUpperCase() + "/"), page);
		titles.add(page.title);
		descriptions.add(tags.description);
	}
	assert.equal(titles.size, 3);
	assert.equal(descriptions.size, 3);
});

test("only the shop publishes the current menu and unknown routes are excluded from search", () => {
	const catalog = getPageSeo("/").schemas["products-jsonld"]["@graph"];
	const site = getPageSeo("/").schemas["website-jsonld"];
	assert.equal(site.name, "Bavo Bakes");
	assert.equal(site.publisher["@id"], getPageSeo("/").schemas["bakery-jsonld"]["@id"]);
	assert.equal(getPageSeo("/contact").schemas["website-jsonld"], null);
	assert.deepEqual(catalog.map(product => product.name), COOKIES.map(cookie => cookie.name));
	assert.equal(getPageSeo("/feedback").schemas["products-jsonld"], null);
	assert.equal(getPageSeo("/contact").schemas["products-jsonld"], null);
	const missing = getPageSeo("/missing-page");
	assert.match(missing.meta.find(tag => tag.name === "robots").content, /noindex/);
	assert.equal(missing.schemas["bakery-jsonld"], null);
});
