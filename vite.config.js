import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Inlines emitted CSS bundles into dist/index.html during production builds so
 * the initial document has zero render-blocking external stylesheet requests.
 */
function inlineCssPlugin() {
  return {
    name: "inline-css",
    apply: "build",
    enforce: "post",
    transformIndexHtml(html, ctx) {
      const bundle = ctx.bundle;
      if (!bundle) return html;

      let result = html;
      for (const [fileName, asset] of Object.entries(bundle)) {
        if (fileName.endsWith(".css") && asset.type === "asset") {
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const linkRe = new RegExp(`<link[^>]*href="/?${escaped}"[^>]*>`, "i");
          if (linkRe.test(result)) {
            result = result.replace(linkRe, `<style>${asset.source}</style>`);
            delete bundle[fileName];
          }
        }
      }
      return result;
    },
  };
}

export default defineConfig({
  plugins: [react(), inlineCssPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
        },
      },
    },
  },
  server: { port: 5173, proxy: { "/api": "http://localhost:8787" } },
});
