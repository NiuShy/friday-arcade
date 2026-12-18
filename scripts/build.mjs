import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { Script } from "node:vm";
import assert from "node:assert/strict";
import catalog from "../catalog.js";

const root = new URL("../", import.meta.url);
const output = new URL("arcade/", root);
const check = process.argv.includes("--check");
const names = new Set(["index"]);
const read = (path) => readFileSync(new URL(path, root), "utf8");
for (const [id, title, mode, description, color, ...preview] of catalog) {
  assert.match(id, /^[a-z][a-z0-9-]*$/);
  assert(!names.has(id), "入口重名 " + id);
  assert(title && mode && description);
  assert.match(color, /^#[0-9a-f]{6}$/i);
  assert(
    id === "rally" ||
      (preview.length === 3 &&
        preview.every(Number.isFinite) &&
        preview[2] > 0),
    "缺少预览尺寸 " + id,
  );
  names.add(id);
}
const files = new Map();
for (const id of names) {
  const file = id + ".html";
  const html = read(file)
    .replace(
      /<link rel="stylesheet" href="([^"]+)"\s*\/?>/g,
      (_, src) => "<style>" + read(src) + "</style>",
    )
    .replace(
      /<script src="([^"]+)"><\/script>/g,
      (_, src) => "<script>" + read(src) + "</script>",
    );
  assert(/<title>.+?<\/title\s*>/.test(html), file+" 缺少标题");
  assert(
    !/<script[^>]+src=|<link[^>]+stylesheet/.test(html),
    file + " 未完整打包",
  );
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert(scripts.length > 0, file + " 缺少脚本");
  for (const [, code] of scripts) new Script(code, { filename: file });
  files.set(file, html);
}
files.set("rally.jpg", readFileSync(new URL("rally.jpg", root)));
if (!check) {
  mkdirSync(output, { recursive: true });
  for (const [file, data] of files) writeFileSync(new URL(file, output), data);
}
console.log(
  check ? "源码检查通过" : "已生成 arcade/ 离线包",
  [...files.keys()].join(", "),
);
