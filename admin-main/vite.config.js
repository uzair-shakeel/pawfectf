import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      ignored: ["**/src.zip"],
    },
    proxy: {
      "/api": {
        target:
          "https://qt6hfks5dj.execute-api.eu-central-1.amazonaws.com/development",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        secure: false,
      },
    },
  },
});
