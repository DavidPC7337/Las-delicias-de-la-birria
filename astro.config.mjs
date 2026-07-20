import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import icon from "astro-icon";
import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://lasdeliciasdelabirria.com.mx",
  security: {
    checkOrigin: false,
  },
  vite: {
    plugins: [tailwindcss(), icon()],
  },
  output: "server",
  adapter: node({ mode: "standalone" }),
  build: {
    inlineStylesheets: "always",
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) =>
        !page.includes("/dashboard") &&
        !page.includes("/waiter") &&
        !page.includes("/client"),
    }),
  ],
});
