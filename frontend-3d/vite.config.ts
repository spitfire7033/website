import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const staticOutDir = path.resolve(__dirname, "../static/3d");
const templateOutPath = path.resolve(__dirname, "../templates/3d.html");

function syncFlaskTemplate(): Plugin {
  return {
    name: "sync-flask-template",
    closeBundle() {
      const builtIndex = path.join(staticOutDir, "index.html");
      if (fs.existsSync(builtIndex)) {
        fs.mkdirSync(path.dirname(templateOutPath), { recursive: true });
        fs.copyFileSync(builtIndex, templateOutPath);
        fs.unlinkSync(builtIndex);
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: "/static/3d/",
  plugins: [react(), tailwindcss(), syncFlaskTemplate()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: staticOutDir,
    emptyOutDir: true,
  },
});
