import { bundle } from "lightningcss";
import { writeFileSync, mkdirSync, readdirSync, statSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = resolve(__dirname, "src/pkcds.css");
const outDir = resolve(__dirname, "dist");
const outFile = resolve(outDir, "pkcds.css");
const srcDir = resolve(__dirname, "src");

function build() {
  mkdirSync(outDir, { recursive: true });
  const result = bundle({
    filename: src,
    minify: true,
  });
  writeFileSync(outFile, result.code);
  console.log(`Built ${outFile}`);
}

function watch() {
  build();
  console.log("Watch mode: polling src/ every 2s...");
  let lastBuild = Date.now();

  setInterval(() => {
    const changed = readdirSync(srcDir).some((f) => {
      const s = statSync(resolve(srcDir, f));
      return s.mtimeMs > lastBuild;
    });
    if (changed) {
      try {
        build();
        lastBuild = Date.now();
      } catch (e) {
        console.error("Build error:", e.message);
      }
    }
  }, 2000);
}

const cmd = process.argv[2];
if (cmd === "watch") {
  watch();
} else {
  build();
}
