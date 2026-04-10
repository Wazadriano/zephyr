/* Serveur de dev local pour Zephyr Studio (stack Astro + Express).
 *
 * Deux modes supportes :
 *   1. Mode STATIC (defaut) : sert frontend-astro/dist/ (necessite un `npm run build` prealable)
 *   2. Mode PROXY          : proxifie vers astro dev (localhost:4321) pour HMR
 *
 * Dans les deux cas, /api/* est proxifie vers le backend Express (localhost:3000).
 *
 * Usage :
 *   node dev-server.js                # mode static, sert dist/
 *   node dev-server.js --proxy        # mode proxy vers astro dev
 *   ASTRO_PORT=4322 node dev-server.js --proxy
 */

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const FRONT_PORT = 8080;
const BACK_PORT = 3000;
const ASTRO_PORT = parseInt(process.env.ASTRO_PORT || "4321", 10);
const PROXY_MODE = process.argv.includes("--proxy");
const DIST_DIR = path.join(__dirname, "frontend-astro", "dist");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ttf": "font/ttf",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

// Lance le backend Express
console.log("[DEV] Backend Express sur port " + BACK_PORT + "...");
const backend = spawn("node", ["server.js"], {
  cwd: path.join(__dirname, "backend"),
  stdio: "inherit",
  env: { ...process.env, PORT: String(BACK_PORT) },
});
backend.on("error", (err) => console.error("[DEV] Erreur backend:", err.message));

// Mode proxy : lance aussi `npm run dev` dans frontend-astro
let astro = null;
if (PROXY_MODE) {
  console.log("[DEV] Astro dev sur port " + ASTRO_PORT + "...");
  astro = spawn(process.platform === "win32" ? "npm.cmd" : "npm", ["run", "dev"], {
    cwd: path.join(__dirname, "frontend-astro"),
    stdio: "inherit",
    env: { ...process.env, HOST: "127.0.0.1" },
  });
  astro.on("error", (err) => console.error("[DEV] Erreur Astro:", err.message));
}

function proxyTo(targetPort, req, res) {
  const options = {
    hostname: "127.0.0.1",
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: { ...req.headers, host: "127.0.0.1:" + targetPort },
  };
  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });
  proxyReq.on("error", () => {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Upstream non disponible (port " + targetPort + ")" }));
  });
  req.pipe(proxyReq);
}

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath === "/") urlPath = "/index.html";

  // Empeche le path traversal
  const safePath = path.normalize(urlPath).replace(/^(\.\.(\/|\\|$))+/, "");
  let filePath = path.join(DIST_DIR, safePath);

  // Essaie d'abord tel quel, puis .html, puis /index.html (routing Astro)
  const candidates = [
    filePath,
    filePath + ".html",
    path.join(filePath, "index.html"),
  ];

  for (const candidate of candidates) {
    try {
      const stat = fs.statSync(candidate);
      if (stat.isFile()) {
        const ext = path.extname(candidate).toLowerCase();
        const contentType = MIME_TYPES[ext] || "application/octet-stream";
        res.writeHead(200, { "Content-Type": contentType });
        fs.createReadStream(candidate).pipe(res);
        return;
      }
    } catch (_) { /* continue */ }
  }

  res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
  res.end("<h1>404 - Page non trouvee</h1><p><a href='/'>Retour a l'accueil</a></p>");
}

const server = http.createServer((req, res) => {
  // API toujours proxifiee vers Express
  if (req.url.startsWith("/api/")) {
    return proxyTo(BACK_PORT, req, res);
  }

  // Sinon : proxy vers Astro dev OU static depuis dist/
  if (PROXY_MODE) {
    return proxyTo(ASTRO_PORT, req, res);
  }

  // Mode static : verifie que dist/ existe
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      "<h1>Build Astro manquant</h1>" +
      "<p>Lance d'abord : <code>cd frontend-astro && npm install && npm run build</code></p>" +
      "<p>Ou utilise le mode proxy : <code>node dev-server.js --proxy</code></p>"
    );
    return;
  }

  serveStatic(req, res);
});

server.listen(FRONT_PORT, () => {
  console.log("");
  console.log("===========================================");
  console.log("  Zephyr Studio - Dev Server (Astro)");
  console.log("===========================================");
  console.log("  Mode   : " + (PROXY_MODE ? "PROXY -> astro dev:" + ASTRO_PORT : "STATIC dist/"));
  console.log("  Front  : http://localhost:" + FRONT_PORT);
  console.log("  API    : http://localhost:" + FRONT_PORT + "/api/health");
  console.log("  Backend: http://localhost:" + BACK_PORT);
  if (PROXY_MODE) console.log("  Astro  : http://localhost:" + ASTRO_PORT);
  console.log("===========================================");
  console.log("");
});

function shutdown() {
  console.log("\n[DEV] Arret...");
  if (backend) backend.kill();
  if (astro) astro.kill();
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
