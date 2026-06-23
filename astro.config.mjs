import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import { output } from "framer-motion/client";
import icon from "astro-icon";

export default defineConfig({
  vite: {
    plugins: [tailwindcss(), icon()],
  },
  output: "server",
  integrations: [react()],
});
