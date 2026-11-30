import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import { createServer } from "vite";

export const storefrontEntries = ["index.html", "feedback/index.html", "contact/index.html"];

export function storefrontHtml() {
	let config;
	let devServer;
	let buildRenderer;
	let cacheDirectory;
	return {
		name: "storefront-first-paint",
		configResolved(resolved) { config = resolved; },
		configureServer(server) { devServer = server; },
		transformIndexHtml: {
			order: "pre",
			async handler(html, context) {
				const url = new URL(context.originalUrl || context.path, "http://storefront.local");
				const path = url.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "").toLowerCase();
				const pathname = storefrontEntries.includes(path.slice(1) + "/index.html") ? path : "/";
				if (!devServer) {
					buildRenderer ??= (async () => {
						cacheDirectory = await mkdtemp(join(tmpdir(), "bavo-html-"));
						return createServer({
							cacheDir: cacheDirectory,
							root: config.root, mode: config.mode, configFile: false,
							plugins: [react()], appType: "custom",
							server: { middlewareMode: true, ws: false, hmr: false, watch: null },
							optimizeDeps: { noDiscovery: true, include: [] },
						});
					})();
				}
				const renderer = devServer || await buildRenderer;
				const { renderStorefront, renderStorefrontHead } = await renderer.ssrLoadModule("/src/entry-server.jsx");
				const template = html.includes("<!--storefront-->")
					? html : await readFile(join(config.root, "index.html"), "utf8");
				// Responsive pictures in the HTML let the browser select the correct source itself.
				const markup = renderStorefront(pathname).replace(/<link rel="preload" as="image"[^>]*>/g, "");
				return template
					.replace("<!--storefront-head-->", () => renderStorefrontHead(pathname))
					.replace("data-first-paint", `data-first-paint data-page="${pathname}"`)
					.replace("<!--storefront-->", () => markup);
			},
		},
		async closeBundle() {
			try { if (buildRenderer) await (await buildRenderer).close(); }
			finally { if (cacheDirectory) await rm(cacheDirectory, { recursive: true, force: true }); }
		},
	};
}
