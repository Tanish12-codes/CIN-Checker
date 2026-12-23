// Serves dist/ with the headers from vercel.json, so tests run under the live security policy.
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../../", import.meta.url));
const dist = join(root, "dist");
const { headers } = JSON.parse(await readFile(join(root, "vercel.json"), "utf8"));
const rules = headers.map((rule) => ({ pattern: new RegExp(`^${rule.source}$`), headers: rule.headers }));
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const path = new URL(request.url, "http://localhost").pathname;
  const file = normalize(join(dist, path === "/" ? "index.html" : path));
  for (const rule of rules) {
    if (rule.pattern.test(path)) for (const { key, value } of rule.headers) response.setHeader(key, value);
  }
  try {
    if (!file.startsWith(dist + sep)) throw new Error("outside dist");
    const type = types[extname(file)] ?? "application/octet-stream";
    let body = await readFile(file);
    response.setHeader("Content-Type", type);
    if (/text|svg/.test(type) && /gzip/.test(request.headers["accept-encoding"] ?? "")) {
      response.setHeader("Content-Encoding", "gzip");
      body = gzipSync(body);
    }
    response.end(body);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
  }
}).listen(port, "127.0.0.1", () => console.log(`Serving dist on http://127.0.0.1:${port}`));
