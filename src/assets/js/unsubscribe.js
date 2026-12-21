// /unsubscribe/?e=<email>&t=<token>: the link at the bottom of every notice
// email. Asks before unsubscribing, so email security scanners that open
// links can't unsubscribe anyone by accident.
document.addEventListener("DOMContentLoaded", () => {
  const box = document.querySelector(".unsub");
  if (!box) return;
  const params = new URLSearchParams(location.search);
  const email = params.get("e");
  const token = params.get("t");
  if (!email || !token || !box.dataset.endpoint) return;

  const ask = box.querySelector(".unsub-ask");
  const msg = box.querySelector(".unsub-msg");
  const help = box.querySelector(".unsub-help");
  const button = box.querySelector(".unsub-go");
  box.querySelector(".unsub-email").textContent = email;
  ask.hidden = false;
  help.hidden = true;

  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      const res = await fetch(box.dataset.endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "unsubscribe", email, token }),
      }).then((r) => r.json());
      if (res.ok) {
        ask.hidden = true;
        msg.textContent = "Done. You won’t get school notices by email any more. 已退订。";
      } else {
        msg.textContent = res.error || "Sorry, that didn’t work. Please email us instead.";
        help.hidden = false;
        button.disabled = false;
      }
    } catch {
      msg.textContent = "We couldn’t reach the mailing list. Please try again later, or email us.";
      help.hidden = false;
      button.disabled = false;
    }
    msg.hidden = false;
  });
});
