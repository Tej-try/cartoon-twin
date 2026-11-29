import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// When deployed to GitHub Pages the site lives at /<repo-name>/
// The workflow sets VITE_BASE_PATH=/<repo-name>/ at build time.
// Locally (no env var) it stays at "/" so dev server works unchanged.
const base = process.env.VITE_BASE_PATH ?? "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  optimizeDeps: { exclude: ["@huggingface/transformers"] },
  build: { chunkSizeWarningLimit: 1500 },
  test: { environment: "node" },
});
