// Checks every internal link and image in the built site (_site) and
// reports any that point to a page or file that doesn't exist.
// Run with: npm run check
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = "_site";
const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith(".html")) files.push(p);
  }
})(root);

const ids = new Map();
for (const f of files) {
  const html = readFileSync(f, "utf8");
  ids.set(f, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

const prefix = (process.env.PATH_PREFIX || "/").replace(/\/$/, "");
const target = (url) => {
  let path = url.split("#")[0].split("?")[0];
  if (prefix && path.startsWith(prefix + "/")) path = path.slice(prefix.length);
  if (path.endsWith("/")) return join(root, path, "index.html");
  return join(root, path);
};

let bad = 0;
for (const f of files) {
  const html = readFileSync(f, "utf8");
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|webcal:)/.test(url)) continue;
    let file, hash;
    if (url.startsWith("#")) { file = f; hash = url.slice(1); }
    else { file = target(url); hash = url.split("#")[1]; }
    if (!existsSync(file)) { console.log(`${f}: missing ${url}`); bad++; continue; }
    if (hash && file.endsWith(".html") && !ids.get(file)?.has(hash)) { console.log(`${f}: no #${hash} in ${url}`); bad++; }
  }
}
console.log(bad ? `${bad} broken link(s)` : `All internal links OK (${files.length} pages)`);
process.exit(bad ? 1 : 0);
