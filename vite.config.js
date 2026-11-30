import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { storefrontEntries, storefrontHtml } from "./scripts/storefront-html.js";

export default defineConfig({
	plugins: [storefrontHtml(), react(), tailwindcss()],
	build: { rolldownOptions: { input: storefrontEntries } },
});
