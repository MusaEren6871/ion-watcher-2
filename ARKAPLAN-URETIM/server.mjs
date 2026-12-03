// Yerel üretici sunucusu: generator.html'i sunar, POST /save/<ad> ile PNG'yi out4'e yazar (yalnızca 127.0.0.1)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const outDir = path.join(dir, "cikti");
fs.mkdirSync(outDir, { recursive: true });
const port = Number(process.argv[2] || 4030);
http.createServer((req, res) => {
  if (req.method === "POST" && req.url.startsWith("/save/")) {
    const name = path.basename(decodeURIComponent(req.url.slice(6))).replace(/[^a-zA-Z0-9_.-]/g, "");
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      fs.writeFileSync(path.join(outDir, name), Buffer.concat(chunks));
      res.end("ok " + name);
    });
    return;
  }
  if (req.method === "GET" && /^\/[a-zA-Z0-9_-]+\.jpg$/.test(req.url)) {
    const tex = path.join(dir, req.url.slice(1));
    if (fs.existsSync(tex)) {
      res.setHeader("Content-Type", "image/jpeg");
      res.end(fs.readFileSync(tex));
      return;
    }
  }
  const f = path.join(dir, req.url.startsWith("/t") ? "genT.html" : "generator.html");
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(fs.readFileSync(f));
}).listen(port, "127.0.0.1", () => console.log("generator on " + port));
