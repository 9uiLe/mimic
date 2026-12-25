import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://9uile.github.io",
  base: "/mimic",
  output: "static",
  trailingSlash: "always",
  integrations: [react()],
  vite: {
    server: {
      fs: {
        allow: [".."],
      },
    },
  },
});
