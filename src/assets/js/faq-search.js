// Matches a typed question against the FAQ list (English or Chinese).
// Runs entirely in the visitor's browser: nothing typed is sent anywhere.
// Also imported by tests/faq.test.js.

const STOP = new Set(
  ("a an and are as at be but by can could do does did for from get got have how i if in into is it its me my " +
   "of on or our please should so that the their them there they this to us was we what when where which who " +
   "why will with would you your yours wcs school chinese class classes day days").split(" ")
);
// Common Chinese characters that carry little meaning on their own.
const STOP_ZH = new Set("的了吗呢吧啊么我你您他她们是在有和与就都也还要会能可以怎什哪个这那".split(""));

const HAN = /[㐀-鿿豈-﫿]/;

function stem(w) {
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && w.endsWith("es") && /(ch|sh|x|ss)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  return w;
}

export function tokens(text) {
  const out = [];
  const s = String(text || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/<[^>]+>/g, " ")
    .replace(/[’']/g, "");
  for (const w of s.match(/[a-z0-9]+/g) || []) {
    if (!STOP.has(w)) out.push(stem(w));
  }
  // Chinese: overlapping pairs of characters, plus single meaningful characters.
  for (const run of s.match(/[㐀-鿿豈-﫿]+/g) || []) {
    const chars = [...run];
    for (let i = 0; i < chars.length - 1; i++) out.push(chars[i] + chars[i + 1]);
    for (const c of chars) if (!STOP_ZH.has(c)) out.push(c);
  }
  return out;
}

export const hasChinese = (text) => HAN.test(String(text || ""));

// Builds a lookup for each entry once: token -> weight.
export function index(entries) {
  return entries.map((e) => {
    const w = new Map();
    const add = (text, weight) => {
      for (const t of tokens(text)) w.set(t, Math.max(w.get(t) || 0, weight));
    };
    add(e.a, 1);
    add(e.aZh, 1);
    add(e.q, 3);
    add(e.qZh, 3);
    add((e.keys || []).join(" "), 3);
    const phrases = (e.keys || []).filter((k) => /\s/.test(k)).map((k) => k.toLowerCase());
    return { entry: e, weights: w, phrases };
  });
}

function weightFor(token, weights) {
  if (weights.has(token)) return weights.get(token);
  // Partial English words: "regist" finds "registration".
  if (token.length >= 4 && /^[a-z0-9]+$/.test(token)) {
    let best = 0;
    for (const [t, wt] of weights) {
      if (t.startsWith(token)) best = Math.max(best, wt * 0.7);
    }
    return best;
  }
  return 0;
}

// Returns up to `limit` entries, best first. Weak matches are left out.
export function search(indexed, query, limit = 3) {
  const qt = [...new Set(tokens(query))];
  if (!qt.length) return [];
  const scored = [];
  for (const item of indexed) {
    let score = 0;
    for (const t of qt) {
      // A single Chinese character counts for less than a two-character word.
      const factor = t.length === 1 && HAN.test(t) ? 0.4 : 1;
      score += weightFor(t, item.weights) * factor;
    }
    // A whole key phrase typed in the question ("classes for parents") counts extra.
    const plain = " " + String(query).toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]+/g, " ") + " ";
    for (const p of item.phrases) if (plain.includes(` ${p} `)) score += 3;
    if (score >= 2) scored.push({ entry: item.entry, score });
  }
  scored.sort((a, b) => b.score - a.score);
  if (!scored.length) return [];
  // Keep only answers reasonably close to the best one.
  const top = scored[0].score;
  return scored.filter((s) => s.score >= top * 0.5).slice(0, limit).map((s) => s.entry);
}
