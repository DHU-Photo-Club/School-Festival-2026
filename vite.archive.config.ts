import { cp } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

const location = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
 root: location("./archive-site/"),
 publicDir: false,
 plugins: [svelte(), {
  name: "archive-public-assets",
  async writeBundle({ dir }) {
   if (!dir) return;
   await cp(location("./public/archive/"), join(dir, "archive"), { recursive: true });
   await cp(location("./public/fonts/"), join(dir, "fonts"), { recursive: true });
  },
 }],
 build: { outDir: location("./dist/archive/"), emptyOutDir: true },
});
