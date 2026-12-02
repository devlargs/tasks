// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { createHash } from "node:crypto";
import { THEME_SCRIPT } from "./src/lib/themeScript";

export default defineConfig({
  site: "https://tasks.ralphlargo.com",
  // Every page and route reads the device's Notion connection at request time
  output: "server",
  adapter: vercel(),
  integrations: [react()],
  // Pages send a Content-Security-Policy header with hashes for Astro's own
  // inline scripts (the island loader) and the theme script in Layout.astro,
  // which Astro doesn't hash itself because it's `is:inline`.
  // Inline styles stay allowed: React renders `style` attributes. The other
  // security headers, and the CSP for non-page replies, are set in
  // src/middleware.ts.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: {
        hashes: [`sha256-${createHash("sha256").update(THEME_SCRIPT).digest("base64")}`],
      },
      styleDirective: {
        resources: ["'self'", "'unsafe-inline'"],
      },
    },
  },
  // No Markdown here, and Shiki's inline styles would trip the CSP warning
  markdown: { syntaxHighlight: false },
  vite: {
    plugins: [tailwindcss()],
  },
});
