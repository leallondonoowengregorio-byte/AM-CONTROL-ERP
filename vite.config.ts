import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },

  vite: {
    plugins: [
      VitePWA({
        registerType: "autoUpdate",
        injectRegister: "auto",

        manifest: {
          name: "AM Control ERP",
          short_name: "AM Control",
          description: "ERP para AM Pantallas LED",
          theme_color: "#0F1117",
          background_color: "#0F1117",
          display: "standalone",
          start_url: "/",
          scope: "/",

          icons: [
            {
              src: "/icon-192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "/icon-512.png",
              sizes: "512x512",
              type: "image/png",
            },
          ],
        },

        workbox: {
          globPatterns: ["**/*.{js,css,html,png,svg,ico,json}"],
        },
      }),
    ],
  },
});