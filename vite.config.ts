import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: { exclude: ["@huggingface/transformers"] },
  build: { chunkSizeWarningLimit: 1500 },
  test: { environment: "node" },
});
