// Mobile menu toggle. Without JavaScript the menu is simply always shown.
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("is-open", !open);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      toggle.focus();
    }
  });
});

// Newsletter sign-up forms (only rendered when the school's Apps Script is set up).
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("form.signup").forEach((form) => {
    const msg = form.querySelector(".signup-msg");
    const button = form.querySelector("button");
    const say = (text) => { msg.textContent = text; msg.hidden = false; };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      button.disabled = true;
      try {
        const res = await fetch(form.dataset.endpoint, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "subscribe",
            email: form.elements.email.value.trim(),
            source: form.dataset.source,
            website: form.elements.website.value,
          }),
        }).then((r) => r.json());
        if (res.ok) {
          form.reset();
          say(res.already ? "You’re already on the list. Thank you!" : "Thank you. You’re on the list.");
        } else {
          say(res.error || (res.errors && res.errors[0]) || "Sorry, that didn’t work. Please try again.");
        }
      } catch {
        say("We couldn’t reach the sign-up system. Please try again later.");
      } finally {
        button.disabled = false;
      }
    });
  });
});
