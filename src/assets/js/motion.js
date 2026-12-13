// Reveal-on-scroll for the Westwood Chinese School site.
// Does nothing if the visitor prefers reduced motion or the browser lacks
// IntersectionObserver, so content is always visible without it.
(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches || !("IntersectionObserver" in window)) return;

  // Things that fade up as they scroll into view. Groups of siblings
  // (cards, list rows, photos) get a short stagger.
  const SINGLE = [
    ".section-head",
    ".sunday > div > figure",
    ".place > div",
    ".block > h2",
    ".block-intro",
    ".note",
    ".prose > h2",
    ".table-scroll",
    ".cols > div",
  ];
  const GROUPS = [
    ".tracks > .track",
    ".timeline > li",
    ".gallery > figure",
    ".newslist > li",
    ".videos > .video",
    ".class-list > .class-item",
    ".people > div",
    ".levels > li",
    "details.faq",
  ];
  const STAGGER = 0.08; // seconds between siblings
  const MAX_STAGGER = 0.4;

  const start = () => {
    const fold = window.innerHeight * 0.92;
    const belowFold = (el) => el.getBoundingClientRect().top > fold;
    // Leave the registration form and anything inside it alone.
    const skip = (el) => el.closest(".reg, .reg-done, form");

    const targets = new Set();
    const mark = (el, delay) => {
      if (targets.has(el) || skip(el) || !belowFold(el)) return;
      el.style.setProperty("--reveal-delay", `${delay}s`);
      el.classList.add("reveal");
      targets.add(el);
    };

    SINGLE.forEach((sel) => document.querySelectorAll(sel).forEach((el) => mark(el, 0)));
    GROUPS.forEach((sel) => {
      const seen = new Map(); // parent -> index, so stagger restarts per group
      document.querySelectorAll(sel).forEach((el) => {
        const i = seen.get(el.parentElement) || 0;
        seen.set(el.parentElement, i + 1);
        mark(el, Math.min(i * STAGGER, MAX_STAGGER));
      });
    });

    // The Sunday timeline also draws a line down its left edge.
    document.querySelectorAll(".timeline").forEach((el) => {
      if (!skip(el)) { el.classList.add("js-timeline"); targets.add(el); }
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0 });

    targets.forEach((el) => io.observe(el));

    // Jumping to an anchor (e.g. /classes/#bilingual) or printing should
    // never show half-faded content.
    const showAll = () => targets.forEach((el) => { el.classList.add("is-in"); io.unobserve(el); });
    window.addEventListener("beforeprint", showAll);
    reduce.addEventListener?.("change", (e) => { if (e.matches) showAll(); });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
