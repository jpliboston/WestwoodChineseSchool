// Registration form: adds students, shows a live total, and submits to the
// school's Google Apps Script (see apps-script/README.md).
(function () {
  "use strict";

  var form = document.getElementById("reg-form");
  if (!form) return;

  var catalog = JSON.parse(document.getElementById("catalog").textContent);
  var endpoint = form.getAttribute("data-endpoint");
  var list = document.getElementById("students");
  var template = document.getElementById("student-template");
  var addBtn = document.getElementById("add-student");
  var summary = document.getElementById("summary");
  var errorsBox = document.getElementById("form-errors");
  var submitBtn = form.querySelector(".reg-submit");
  var MAX_STUDENTS = 8;
  var DRAFT_KEY = "wcs-registration-draft";

  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var today = function () {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  };
  var longDate = function (iso) {
    return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric" });
  };

  // ---------- Students ----------

  function addStudent(values) {
    var node = template.content.firstElementChild.cloneNode(true);
    var n = list.children.length + 1;
    node.querySelectorAll("[data-f]").forEach(function (el) {
      var id = "s" + n + "-" + el.getAttribute("data-f") + "-" + Math.random().toString(36).slice(2, 6);
      el.id = id;
      if (values && values[el.getAttribute("data-f")] != null) el.value = values[el.getAttribute("data-f")];
    });
    node.querySelector(".remove-student").addEventListener("click", function () {
      node.remove();
      renumber();
      update();
    });
    list.appendChild(node);
    renumber();
    return node;
  }

  function renumber() {
    var items = list.querySelectorAll(".student");
    items.forEach(function (el, i) {
      el.querySelector(".student-title").innerHTML = "Student " + (i + 1) + ' <span class="zh" lang="zh-Hans">学生 ' + (i + 1) + "</span>";
      el.querySelector(".remove-student").hidden = items.length === 1;
    });
    addBtn.hidden = items.length >= MAX_STUDENTS;
  }

  function readStudents() {
    var out = [];
    list.querySelectorAll(".student").forEach(function (el) {
      var s = {};
      el.querySelectorAll("[data-f]").forEach(function (f) { s[f.getAttribute("data-f")] = f.value.trim(); });
      out.push(s);
    });
    return out;
  }

  function readFamily() {
    var f = {};
    ["g1First", "g1Last", "g1Chinese", "g1Email", "g2First", "g2Last", "g2Chinese", "g2Email",
      "address", "city", "state", "zip", "cellPhone", "homePhone"].forEach(function (k) {
      f[k] = form.elements[k].value.trim();
    });
    ["newFamily", "newAddress", "staff", "parentRep"].forEach(function (k) { f[k] = form.elements[k].checked; });
    return f;
  }

  // ---------- Summary ----------

  function renderQuote(q, target) {
    var html = "";
    q.students.forEach(function (s) {
      if (!s.lines.length) return;
      html += '<div class="sum-student"><p class="sum-name">' + esc(s.name) + "</p><ul>";
      s.lines.forEach(function (l) {
        html += "<li><span>" + esc(l.name + (l.level ? " (" + l.level + ")" : "")) +
          (l.payTo === "teacher" ? ' <span class="muted">· paid to teacher</span>' : "") +
          "</span><span>" + money(l.fee) + "</span></li>";
      });
      html += "</ul></div>";
    });
    if (!html) {
      target.innerHTML = '<p class="muted">Choose classes to see your total. <span class="zh" lang="zh-Hans">选好课程后显示费用。</span></p>';
      return;
    }
    var row = function (label, value, cls) {
      return '<li' + (cls ? ' class="' + cls + '"' : "") + "><span>" + label + "</span><span>" + value + "</span></li>";
    };
    html += '<ul class="sum-totals">' +
      row("Tuition <span class=\"zh\" lang=\"zh-Hans\">学费</span>", money(q.tuition)) +
      (q.discount ? row("Family discount", "−" + money(q.discount)) : "") +
      row("Parent duty fee" + (q.parentDuty ? "" : " <span class=\"muted\">(adult classes only)</span>"), money(q.parentDuty)) +
      row("Registration fee" + (q.registrationFeeWaivable ? ' <span class="muted">(waived if paid by ' + longDate(catalog.fees.earlyDeadline) + ")</span>" : ""), money(q.registrationFee)) +
      row("Total due to WCS <span class=\"zh\" lang=\"zh-Hans\">应付 WCS 总额</span>", money(q.total), "sum-grand") +
      (q.payTeacher ? row("Chinese dance, paid to the dance teacher", money(q.payTeacher)) : "") +
      "</ul>";
    target.innerHTML = html;
  }

  function update() {
    var students = readStudents();
    var q = WCSFees.quote(catalog, { students: students }, today());
    // Only show time clashes live; "choose a class" is shown on submit.
    var clashes = q.problems.filter(function (p) { return /same time/.test(p); });
    renderQuote(q, summary);
    if (clashes.length) {
      summary.insertAdjacentHTML("beforeend", '<p class="clash">' + clashes.map(esc).join("<br>") + "</p>");
    }
    saveDraft();
    return q;
  }

  // ---------- Draft (kept in this browser only) ----------

  function saveDraft() {
    try {
      var data = { family: readFamily(), students: readStudents(), notes: form.elements.notes.value };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch (e) { /* private mode: ignore */ }
  }

  function loadDraft() {
    try {
      var data = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null");
      if (!data) return false;
      Object.keys(data.family || {}).forEach(function (k) {
        var el = form.elements[k];
        if (!el) return;
        if (el.type === "checkbox") el.checked = !!data.family[k]; else el.value = data.family[k];
      });
      if (data.notes) form.elements.notes.value = data.notes;
      (data.students || []).forEach(function (s) { addStudent(s); });
      return (data.students || []).length > 0;
    } catch (e) { return false; }
  }

  // ---------- Submit ----------

  function showErrors(messages) {
    if (!messages.length) { errorsBox.hidden = true; errorsBox.innerHTML = ""; return; }
    errorsBox.innerHTML = "<p><strong>Please fix the following: <span lang=\"zh-Hans\">请修改以下内容：</span></strong></p><ul>" +
      messages.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>";
    errorsBox.hidden = false;
    errorsBox.setAttribute("tabindex", "-1");
    errorsBox.focus();
  }

  function localErrors(q) {
    var messages = [];
    var firstInvalid = null;
    form.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (el.name === "website") return;
      el.removeAttribute("aria-invalid");
      if (!el.checkValidity()) {
        el.setAttribute("aria-invalid", "true");
        if (!firstInvalid) firstInvalid = el;
      }
    });
    if (firstInvalid) messages.push("Some required fields are empty or invalid. They’re outlined in red. 有必填项未填或格式不对，已用红框标出。");
    if (!form.elements.agree.checked) messages.push("Please tick the box to agree to the waiver. 请勾选同意免责声明。");
    return messages.concat(q.problems);
  }

  // Clear the red outline as soon as a field is fixed.
  function recheck(e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute("aria-invalid") && el.checkValidity()) el.removeAttribute("aria-invalid");
  }
  form.addEventListener("input", function (e) { recheck(e); update(); });
  form.addEventListener("change", recheck);
  form.addEventListener("change", update);
  addBtn.addEventListener("click", function () {
    var node = addStudent();
    // Carry the family name over to save typing.
    var first = list.querySelector('[data-f="lastName"]');
    var last = node.querySelector('[data-f="lastName"]');
    if (first && first !== last && first.value) last.value = first.value;
    node.querySelector('[data-f="firstName"]').focus();
    update();
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = update();
    var messages = localErrors(q);
    showErrors(messages);
    if (messages.length || !endpoint) return;

    var payload = {
      action: "register",
      family: readFamily(),
      students: readStudents(),
      noPhotos: form.elements.noPhotos.checked,
      agree: form.elements.agree.checked,
      signature: form.elements.signature.value.trim(),
      notes: form.elements.notes.value.trim(),
      website: form.elements.website.value,
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending… 提交中…";
    // text/plain keeps this a "simple" request, which Google Apps Script accepts cross-origin.
    fetch(endpoint, { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "text/plain;charset=utf-8" } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) {
          showErrors(res.errors || [res.error || "Your registration couldn’t be saved. Please try again. 注册未能保存，请重试。"]);
          return;
        }
        try { localStorage.removeItem(DRAFT_KEY); } catch (err) { /* ignore */ }
        var done = document.getElementById("reg-done");
        document.getElementById("done-id").textContent = res.id;
        document.getElementById("done-email").textContent = payload.family.g1Email;
        if (res.emailSent === false) {
          document.getElementById("done-mail-ok").hidden = true;
          document.getElementById("done-mail-failed").hidden = false;
        }
        renderQuote(res.quote || q, document.getElementById("done-summary"));
        form.hidden = true;
        done.hidden = false;
        done.focus();
        window.scrollTo(0, 0);
      })
      .catch(function () {
        showErrors(["We couldn’t reach the registration system. Check your internet connection and try again. Your answers are saved in this browser. 无法连接注册系统，请检查网络后重试。您填写的内容已保存在此浏览器中。"]);
      })
      .then(function () {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit registration <span class="zh" lang="zh-Hans">提交注册</span>';
      });
  });

  if (!loadDraft()) addStudent();
  update();
})();
