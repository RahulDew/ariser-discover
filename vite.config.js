import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("framer-motion") || id.includes("gsap") || id.includes("@gsap")) {
            return "vendor-motion";
          }
          if (id.includes("react-markdown") || id.includes("remark") || id.includes("mdast") || id.includes("micromark") || id.includes("unified") || id.includes("hast")) {
            return "vendor-markdown";
          }
          if (id.includes("react-player")) {
            return "vendor-player";
          }
          if (id.includes("react-icons")) {
            return "vendor-icons";
          }
          if (id.includes("react-dom") || id.includes("/react/") || id.includes("@tanstack") || id.includes("zustand")) {
            return "vendor-core";
          }
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "favicon.svg", "logo192.png", "logo512.png"],
      manifest: {
        name: "Ariser Discover",
        short_name: "Ariser Discover",
        description: "Sleek, modern Google Search client designed to search softly.",
        theme_color: "#C14B2C",
        background_color: "#FDF8F2",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "logo192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "logo512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      }
    })
  ]
});
