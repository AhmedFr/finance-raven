/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import type { Plugin } from "vite";

const previewWithoutInstance = (): Plugin => ({
  name: "preview-without-instance",
  configurePreviewServer(server) {
    server.middlewares.use("/api/instance", (_req, res) => {
      res.statusCode = 200;
      res.setHeader("Content-Type", "text/html");
      res.end("<!doctype html><title>finance-raven</title>");
    });
  },
});

export default defineConfig({
  plugins: [
    react(),
    previewWithoutInstance(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png", "logo.svg"],
      manifest: {
        name: "finance-raven",
        short_name: "Raven",
        description: "Ta caisse de micro-entrepreneur : ce qu'il faut garder pour l'URSSAF et les impôts.",
        lang: "fr",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#FFFFFF",
        theme_color: "#FFFFFF",
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: { globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"], navigateFallback: "/index.html", importScripts: ["push-sw.js"] },
    }),
  ],
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? "0.0.0") },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    alias: { "virtual:pwa-register/react": "/src/test/pwaRegisterMock.ts" },
    css: { modules: { classNameStrategy: "non-scoped" } },
  },
});
