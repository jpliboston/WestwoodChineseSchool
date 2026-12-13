// Every old address that needs a redirect page: each entry in redirects.json,
// and the same address with /wp/ in front.
import { readFileSync } from "node:fs";

export default function () {
  const { pages } = JSON.parse(readFileSync(new URL("./redirects.json", import.meta.url), "utf8"));
  const list = [];
  for (const r of pages) {
    list.push(r, { from: "/wp" + r.from, to: r.to });
  }
  return list;
}
