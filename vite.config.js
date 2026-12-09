import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

function offlineShell() {
  return {
    name: "boulder-offline-shell",
    async writeBundle({ dir }, bundle) {
      const files = [
        ...Object.keys(bundle).filter((file) => /\.(js|css|html|woff2)$/.test(file)),
        "manifest.webmanifest",
        "favicon.svg",
        "icon-192.png",
        "icon-512.png",
      ];
      const worker = await readFile(
        new URL("./public/sw.js", import.meta.url),
        "utf8",
      );
      const hash = createHash("sha256").update(worker);
      for (const file of files) {
        hash.update(file).update(await readFile(resolve(dir, file)));
      }
      const revision = hash.digest("hex").slice(0, 16);
      await writeFile(
        resolve(dir, "sw.js"),
        worker
          .replace("/* precache */ []", JSON.stringify(files))
          .replace('/* revision */ "dev"', JSON.stringify(revision)),
      );
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineShell()],
  base: "/boulder-trainer/",
});
