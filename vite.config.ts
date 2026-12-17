// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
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
        includeAssets: ["office-logo.png"],
        manifest: {
          name: "በሀላባ ዞን የአቶቲ ኡሎ ወረዳ ኢኖቬሽንና ቴክኖሎጂ ጽ/ቤት",
          short_name: "ATOTE InT",
          description: "Atoti Ulo Woreda Innovation & Technology Office — official digital services",
          theme_color: "#0B5E63",
          background_color: "#F6FAF2",
          display: "standalone",
          start_url: "/",
          scope: "/",
          lang: "am",
          icons: [
            { src: "/office-logo.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/office-logo.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
            { src: "/office-logo.png", sizes: "512x512", type: "image/png", purpose: "any" },
            { src: "/office-logo.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
          navigateFallback: null,
        },
        devOptions: { enabled: false },
      }),
    ],
  },
});
