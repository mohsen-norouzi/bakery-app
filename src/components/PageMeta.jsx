import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getPageSeo } from "../lib/seo";

export default function PageMeta() {
	const { pathname } = useLocation();

	useEffect(() => {
		const { title, canonical, meta, schemas } = getPageSeo(pathname);
		document.title = title;
		let link = document.head.querySelector('link[rel="canonical"]');
		if (!link) {
			link = document.createElement("link");
			link.rel = "canonical";
			document.head.appendChild(link);
		}
		link.href = canonical;
		for (const tag of meta) {
			const key = tag.name ? "name" : "property";
			let element = document.head.querySelector(`meta[${key}="${tag[key]}"]`);
			if (!element) {
				element = document.createElement("meta");
				element.setAttribute(key, tag[key]);
				document.head.appendChild(element);
			}
			element.content = tag.content;
		}
		for (const [id, data] of Object.entries(schemas)) {
			let script = document.getElementById(id);
			if (!data) {
				script?.remove();
				continue;
			}
			if (!script) {
				script = document.createElement("script");
				script.id = id;
				script.type = "application/ld+json";
				document.head.appendChild(script);
			}
			script.textContent = JSON.stringify(data);
		}
	}, [pathname]);

	return null;
}
