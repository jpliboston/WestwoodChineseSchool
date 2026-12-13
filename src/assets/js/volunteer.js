// Volunteer and teacher sign-up: checks the form and sends it to the school's
// Google Apps Script (see apps-script/README.md), which saves it to the
// Volunteers tab of the registration sheet and emails the school.
(function () {
  "use strict";

  var form = document.getElementById("vol-form");
  if (!form) return;
  var endpoint = form.getAttribute("data-endpoint");
  var errorsBox = document.getElementById("vol-errors");
  var submitBtn = form.querySelector(".vol-submit");
  var interestsBox = document.getElementById("interests");

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var ticked = function (name) {
    return Array.prototype.map.call(form.querySelectorAll('input[name="' + name + '"]:checked'), function (el) { return el.value; });
  };

  function showErrors(messages) {
    if (!messages.length) { errorsBox.hidden = true; errorsBox.innerHTML = ""; return; }
    errorsBox.innerHTML = "<p><strong>Please fix the following: <span lang=\"zh-Hans\">请修改以下内容：</span></strong></p><ul>" +
      messages.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
    errorsBox.hidden = false;
    errorsBox.setAttribute("tabindex", "-1");
    errorsBox.focus();
  }

  function localErrors() {
    var messages = [];
    var bad = false;
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (el.name === "website" || el.type === "checkbox") return;
      el.removeAttribute("aria-invalid");
      if (!el.checkValidity()) { el.setAttribute("aria-invalid", "true"); bad = true; }
    });
    if (bad) messages.push("Please fill in your name and a valid email address. They’re outlined in red. 请填写姓名和有效的电子邮箱（已用红框标出）。");
    if (!ticked("interests").length) messages.push("Please choose at least one way you’d like to help. 请至少选择一项参与方式。");
    return messages;
  }

  form.addEventListener("input", function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute("aria-invalid") && el.checkValidity()) el.removeAttribute("aria-invalid");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var messages = localErrors();
    showErrors(messages);
    if (messages.length || !endpoint) return;

    var val = function (n) { return form.elements[n].value.trim(); };
    var payload = {
      action: "volunteer",
      firstName: val("firstName"), lastName: val("lastName"), chineseName: val("chineseName"),
      email: val("email"), phone: val("phone"), role: val("role"), children: val("children"),
      interests: ticked("interests"), availability: ticked("availability"),
      experience: val("experience"), languages: val("languages"), message: val("message"),
      website: form.elements.website.value,
    };

    var label = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending… 提交中…";
    // text/plain keeps this a "simple" request, which Google Apps Script accepts cross-origin.
    fetch(endpoint, { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "text/plain;charset=utf-8" } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) {
          showErrors(res.errors || [res.error || "Your sign-up couldn’t be saved. Please try again. 未能保存，请重试。"]);
          return;
        }
        document.getElementById("vol-email").textContent = payload.email;
        if (res.emailSent === false) document.getElementById("vol-mail-ok").hidden = true;
        var done = document.getElementById("vol-done");
        form.hidden = true;
        document.querySelectorAll(".vol-intro").forEach(function (el) { el.hidden = true; });
        done.hidden = false;
        done.focus();
        window.scrollTo(0, 0);
      })
      .catch(function () {
        showErrors(["We couldn’t reach the school’s system. Check your internet connection and try again, or email " + (form.getAttribute("data-email") || "the school") + ". 无法连接，请检查网络后重试。"]);
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = label;
      });
  });

  interestsBox.addEventListener("change", function () {
    if (ticked("interests").length) interestsBox.removeAttribute("aria-invalid");
  });
})();
