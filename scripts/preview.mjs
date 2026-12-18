import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import catalog from "../catalog.js";
const pages = new Set([
  "index.html",
  "rally.jpg",
  ...catalog.map(([id]) => id + ".html"),
]);
const port = Number(process.env.PORT || 4173);
createServer((req, res) => {
  const path = req.url.split("?")[0].slice(1) || "index.html";
  if (!pages.has(path)) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader(
    "Content-Type",
    path.endsWith(".jpg") ? "image/jpeg" : "text/html; charset=utf-8",
  );
  res.end(readFileSync(new URL("../arcade/" + path, import.meta.url)));
}).listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));
