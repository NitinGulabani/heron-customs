import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // For "npm run dev" while the Docker stack is running
  server: { proxy: { "/api": "http://localhost:8080", "/health": "http://localhost:8080" } },
});
