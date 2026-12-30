import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Send /api calls to the backend while developing
    proxy: {
      "/api": "http://localhost:5000"
    }
  }
});
