import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    allowedHosts: ["sb-3r0lyazbtilp.vercel.run", ".vercel.run"],
  },
  build: {
    outDir: "dist",
  },
});
