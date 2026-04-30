import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: [".railway.app"],
  },
  preview: {
    host: true,
    allowedHosts: [".railway.app"],
  },
});
