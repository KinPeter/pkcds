import { bundle } from "lightningcss";
import { writeFileSync, mkdirSync, readdirSync, statSync, readFileSync } from "fs";
import { createServer } from "http";
import { resolve, dirname, extname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = resolve(__dirname, "src/pkcds.css");
const outDir = resolve(__dirname, "dist");
const outFile = resolve(outDir, "pkcds.css");
const srcDir = resolve(__dirname, "src");

// Bundle + minify src/pkcds.css (resolving its @imports) into dist/pkcds.css.
function build() {
  mkdirSync(outDir, { recursive: true });
  const result = bundle({
    filename: src,
    minify: true,
  });
  writeFileSync(outFile, result.code);
  console.log(`Built ${outFile}`);
}

const port = 5173;
const clients = new Set();

// Injected into every served HTML page (only in the server response, never on disk).
// Opens an SSE connection to /__reload; when the watcher rebuilds, it swaps the
// stylesheet link's href with a cache-busting query param so new CSS applies
// instantly without a full page reload (scroll position / form state are kept).
const reloadScript = `<script>
(() => {
  const es = new EventSource("/__reload");
  es.addEventListener("build", () => {
    const link = document.querySelector('link[rel="stylesheet"][href*="pkcds.css"]');
    if (link) {
      const base = link.href.split("?")[0];
      link.href = base + "?t=" + Date.now();
    }
  });
})();
</script>`;

// Request handler for the dev server: SSE endpoint for reload notifications,
// plus static serving of the demo page and dist/ output.
function serve(req, res) {
  // Live-reload endpoint. Each connected browser is kept in `clients`;
  // `retry` makes EventSource reconnect automatically if the server restarts.
  if (req.url === "/__reload") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write("retry: 1000\n\n");
    clients.add(res);
    req.on("close", () => clients.delete(res));
    return;
  }

  // Resolve the requested path inside the project root and reject anything
  // that escapes it (basic path traversal protection).
  let path = resolve(__dirname, "." + (req.url === "/" ? "/index.html" : req.url.split("?")[0]));
  if (!path.startsWith(__dirname)) {
    res.writeHead(403);
    res.end();
    return;
  }

  try {
    let body = readFileSync(path);
    // HTML gets the reload script injected before </head>; other files are
    // served as-is with a best-effort Content-Type.
    if (path.endsWith(".html")) {
      body = body.toString("utf8").replace("</head>", reloadScript + "</head>");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(body);
      return;
    }
    const types = { ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };
    res.writeHead(200, { "Content-Type": types[extname(path)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}

// Push a "build" event to all connected browsers, triggering the CSS hot-swap.
function notify() {
  for (const client of clients) client.write("event: build\ndata: rebuild\n\n");
}

// Dev mode: initial build, then serve the demo page and poll src/ every 2s
// (plain polling instead of fs.watch for simplicity/portability). On change,
// rebuild and notify connected browsers. Build errors are logged without
// killing the watcher so a typo doesn't end the dev session.
function watch() {
  build();
  createServer(serve).listen(port, () => {
    console.log(`Watch mode: polling src/ every 2s...`);
    console.log(`Demo page: http://localhost:${port}`);
  });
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
        notify();
      } catch (e) {
        console.error("Build error:", e.message);
      }
    }
  }, 2000);
}

// CLI entry: `node build.js watch` starts dev mode; anything else does a
// one-off build (used by `npm run build`).
const cmd = process.argv[2];
if (cmd === "watch") {
  watch();
} else {
  build();
}
