import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    host: true,
    allowedHosts: [".vercel.run"],
  },
  preview: {
    allowedHosts: [".vercel.run"],
  },
  build: {
    outDir: "dist",
  },
});
