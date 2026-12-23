import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const apiTarget = process.env.VITE_API_PROXY_TARGET ?? "http://127.0.0.1:8000";
const isVercel = Boolean(process.env.VERCEL);

const proxy = {
  "/api": {
    target: apiTarget,
    changeOrigin: true,
  },
  "/health": {
    target: apiTarget,
    changeOrigin: true,
  },
};

export default defineConfig({
  ...(isVercel
    ? {
        cloudflare: false,
        tanstackStart: {
          spa: { enabled: true },
        },
      }
    : {}),
  vite: {
    server: {
      host: "127.0.0.1",
      port: 5173,
      proxy,
    },
    preview: {
      host: "127.0.0.1",
      port: 4173,
      proxy,
    },
  },
});
