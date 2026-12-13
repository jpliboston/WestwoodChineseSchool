// "Questions? 问答" panel. Loads /assets/faq.json the first time it opens
// and searches it in the browser (see faq-search.js).
import { index, search, hasChinese } from "./faq-search.js";

const POPULAR = ["register", "tuition", "when", "closed", "which-chinese", "where"];

const box = document.querySelector(".ask");
if (box) {
  const toggle = box.querySelector(".ask-toggle");
  const panel = box.querySelector(".ask-panel");
  const form = box.querySelector(".ask-form");
  const input = form.elements.q;
  const results = box.querySelector(".ask-results");
  const faqUrl = box.dataset.faq;
  const base = faqUrl.replace(/assets\/faq\.json$/, "");
  let entries = null;
  let indexed = null;
  let loading = null;

  // Answers link to pages as "/registration/"; add the site's folder when it has one.
  const fixLinks = (el) => {
    el.querySelectorAll("a[href^='/']:not([href^='//'])").forEach((a) => {
      a.setAttribute("href", base + a.getAttribute("href").slice(1));
    });
  };

  const load = () =>
    (loading ||= fetch(faqUrl)
      .then((r) => r.json())
      .then((data) => {
        entries = data;
        indexed = index(data);
      }));

  const el = (tag, attrs = {}, html) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    if (html != null) n.innerHTML = html;
    return n;
  };

  function answer(e, zh) {
    const art = el("article", { class: "ask-answer" });
    const render = (useZh) => {
      art.replaceChildren();
      const lang = useZh ? { lang: "zh-Hans" } : {};
      art.append(el("h3", lang, useZh ? e.qZh : e.q));
      art.append(el("p", lang, useZh ? e.aZh : e.a));
      const foot = el("p", { class: "ask-more" });
      foot.append(el("a", { href: e.link.url, class: "arrow-link" }, useZh ? e.link.labelZh : e.link.label));
      const sw = el("button", { type: "button", class: "ask-lang" }, useZh ? "English" : "<span lang=\"zh-Hans\">中文</span>");
      sw.addEventListener("click", () => render(!useZh));
      foot.append(sw);
      art.append(foot);
      fixLinks(art);
    };
    render(zh);
    return art;
  }

  function showPopular() {
    results.replaceChildren();
    results.append(el("p", { class: "ask-label" }, "Common questions <span lang=\"zh-Hans\">常见问题</span>"));
    const list = el("ul", { class: "ask-chips" });
    for (const id of POPULAR) {
      const e = entries.find((x) => x.id === id);
      if (!e) continue;
      const b = el("button", { type: "button" }, `${e.q} <span lang="zh-Hans">${e.qZh}</span>`);
      b.addEventListener("click", () => {
        results.replaceChildren(answer(e, false), backButton());
      });
      const li = el("li");
      li.append(b);
      list.append(li);
    }
    results.append(list);
  }

  function backButton() {
    const b = el("button", { type: "button", class: "ask-back" }, "← More questions <span lang=\"zh-Hans\">更多问题</span>");
    b.addEventListener("click", () => {
      input.value = "";
      showPopular();
      input.focus();
    });
    return b;
  }

  function run() {
    const q = input.value.trim();
    if (!q) return showPopular();
    const zh = hasChinese(q);
    const found = search(indexed, q);
    results.replaceChildren();
    if (!found.length) {
      const { email, phone, phoneHref } = box.dataset;
      results.append(el("div", { class: "ask-none" },
        `<p>Sorry, we couldn’t find an answer to that. Please email <a href="mailto:${email}">${email}</a> or call <a href="tel:${phoneHref}">${phone}</a>.</p>` +
        `<p lang="zh-Hans">抱歉，没有找到答案。请发邮件至 <a href="mailto:${email}">${email}</a> 或致电 <a href="tel:${phoneHref}">${phone}</a>。</p>`));
    } else {
      for (const e of found) results.append(answer(e, zh));
    }
    results.append(backButton());
  }

  let timer;
  input.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => indexed && run(), 250);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    load().then(run);
  });

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    box.classList.toggle("is-open", open);
    if (open) {
      input.focus();
      load()
        .then(() => { if (!results.childElementCount) run(); })
        .catch(() => {
          results.innerHTML = `<p>Questions couldn’t load. Please email <a href="mailto:${box.dataset.email}">${box.dataset.email}</a>.</p>`;
        });
    } else {
      toggle.focus();
    }
  };

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  box.querySelector(".ask-close").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) setOpen(false);
  });
}
