import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };
const version = pkg.version;
const stamp = process.env.GITHUB_SHA?.slice(0, 10) || "local";
export default defineConfig({
  base: "./",
  define: {
    __VERSION__: JSON.stringify(version),
    __BUILD__: JSON.stringify(stamp),
  },
  plugins: [
    {
      name: "release",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "version.json",
          source: JSON.stringify({ version, stamp }),
        });
      },
    },
  ],
});
