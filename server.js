/**
 * Servidor estático ultraleve (zero dependências) para QA local e deploy Railway/Node.
 * Suporta /presente, /presente/, /assets/* e fallback seguro com headers de cache.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3080;
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp4": "video/mp4",
  ".m3u8": "application/vnd.apple.mpegurl",
};

function sendFile(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  const isImmutable = ext === ".woff2" || ext === ".svg" || ext === ".webp";

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not Found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": mime,
      "Cache-Control": isImmutable ? "public, max-age=31536000, immutable" : "no-cache",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const cleanUrl = (req.url || "/").split("?")[0];
  let rel = decodeURIComponent(cleanUrl);

  if (rel === "/presente") {
    res.writeHead(302, { Location: "/presente/" + (req.url.includes("?") ? "?" + req.url.split("?")[1] : "") });
    res.end();
    return;
  }

  if (rel === "/") rel = "/index.html";
  if (rel === "/presente/") rel = "/presente/index.html";

  const candidate = path.normalize(path.join(ROOT, rel));
  if (!candidate.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(candidate, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(res, candidate);
    } else if (!err && stat.isDirectory()) {
      sendFile(res, path.join(candidate, "index.html"));
    } else {
      sendFile(res, path.join(ROOT, "index.html"));
    }
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Pilates na Cadeira 21D Funnel listening on http://127.0.0.1:${PORT}`);
});
