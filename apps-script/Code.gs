/**
 * Westwood Chinese School: registration, newsletter and volunteer back end.
 *
 * Runs as a Google Apps Script web app attached to a Google Sheet that the
 * school owns. The website posts registrations and newsletter sign-ups here;
 * this script checks them, recalculates every fee itself (it never trusts the
 * browser's numbers), saves them to the sheet and emails a confirmation.
 * Every 15 minutes it also emails newsletter subscribers any notice that staff
 * ticked "Email this notice to newsletter subscribers" (see sendNewsletters).
 *
 * Setup instructions: apps-script/README.md
 */

// ---------- Settings (change in Project Settings → Script properties) ----------

function setting_(key, fallback) {
  var v = PropertiesService.getScriptProperties().getProperty(key);
  return v === null || v === "" ? fallback : v;
}

// Where the live website is. Used to load the current classes and fees.
function siteUrl_() {
  return setting_("SITE_URL", "https://jpliboston.github.io/WestwoodChineseSchool").replace(/\/$/, "");
}
// Receives a copy of every registration and is the reply-to for family emails.
function schoolEmail_() {
  return setting_("SCHOOL_EMAIL", "help@westwoodcs.org");
}

var SHEETS = {
  families: {
    name: "Registrations",
    headers: [
      "Received", "Registration ID", "School year", "Status",
      "New family", "New address", "Staff or teacher", "Parent representative",
      "Guardian 1 Chinese name", "Guardian 1 first name", "Guardian 1 last name", "Guardian 1 email",
      "Guardian 2 Chinese name", "Guardian 2 first name", "Guardian 2 last name", "Guardian 2 email",
      "Address", "City", "State", "ZIP", "Home phone", "Cell phone",
      "Students", "Tuition", "Family discount", "Parent duty fee", "Registration fee",
      "Total due to WCS", "Due to dance teacher", "No photos of child", "Signed by", "Notes",
    ],
  },
  students: {
    name: "Students",
    headers: [
      "Received", "Registration ID", "Family last name", "Guardian 1 email",
      "Student Chinese name", "First name", "Last name", "Gender", "Date of birth", "School grade in September",
      "Language class", "Enrichment 1", "Enrichment 2", "Chinese dance", "Tuition", "Due to dance teacher",
    ],
  },
  subscribers: {
    name: "Newsletter",
    headers: ["Received", "Email", "Name", "Source", "Unsubscribed"],
  },
  sends: {
    name: "Newsletter sends",
    headers: ["Notice", "Title", "Started", "Emails sent", "Finished", "Next subscriber row"],
  },
  volunteers: {
    name: "Volunteers",
    headers: [
      "Received", "Status", "First name", "Last name", "Chinese name", "Email", "Phone",
      "Connection to WCS", "Children at WCS", "Interests", "Subjects or experience",
      "Availability", "Languages", "Message",
    ],
  },
};

// What volunteers can tick on /volunteer/. Anything else sent is ignored.
var VOLUNTEER_INTERESTS = {
  teach: "Teach a class",
  substitute: "Substitute teacher",
  ta: "Teaching assistant",
  events: "School events and performances",
  setup: "Setup and cleanup",
  frontdesk: "Front desk and office help",
  media: "Photos, website and newsletter",
  fundraising: "Fundraising",
  tutor: "Peer tutoring (students)",
  other: "Something else",
};
var VOLUNTEER_TIMES = {
  "sun-am": "Sunday mornings",
  "sun-pm": "Sunday afternoons",
  events: "Special events only",
  weekday: "Weekdays or evenings, from home",
};
var VOLUNTEER_ROLES = {
  parent: "WCS parent",
  student: "WCS student",
  alumni: "Former student or parent",
  community: "Community member",
};

// ---------- Web app entry points ----------

function doGet() {
  return json_({ ok: true, service: "Westwood Chinese School registration" });
}

function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body || body.length > 100000) return json_({ ok: false, error: "The form data was empty or too large." });
    var data = JSON.parse(body);

    // Hidden "website" field: people never fill it in, spam bots usually do.
    if (data.website) return json_({ ok: true });

    if (data.action === "subscribe") return json_(subscribe_(data));
    if (data.action === "unsubscribe") return json_(unsubscribe_(data));
    if (data.action === "register") return json_(register_(data));
    if (data.action === "volunteer") return json_(volunteer_(data));
    return json_({ ok: false, error: "Unknown request." });
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({
      ok: false,
      error: "Something went wrong on our side. Please try again, or email " + schoolEmail_() + ".",
    });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- Newsletter ----------

function subscribe_(data) {
  var email = clean_(data.email, 200).toLowerCase();
  if (!isEmail_(email)) return { ok: false, error: "Please enter a valid email address." };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = subscriberSheet_();
    var row = findSubscriber_(sheet, email);
    if (row) {
      // Signing up again after unsubscribing puts them back on the list.
      if (sheet.getRange(row, 5).getValue()) {
        sheet.getRange(row, 5).setValue("");
        return { ok: true };
      }
      return { ok: true, already: true };
    }
    sheet.appendRow([new Date(), email, clean_(data.name, 100), clean_(data.source, 50) || "website", ""]);
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

function unsubscribe_(data) {
  var email = clean_(data.email, 200).toLowerCase();
  if (!isEmail_(email) || String(data.token || "") !== unsubscribeToken_(email)) {
    return { ok: false, error: "This unsubscribe link isn’t valid. Please email " + schoolEmail_() + " and we’ll take you off the list." };
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sheet = subscriberSheet_();
    var row = findSubscriber_(sheet, email);
    if (row && !sheet.getRange(row, 5).getValue()) sheet.getRange(row, 5).setValue(new Date());
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

// The Newsletter tab, with the Unsubscribed column added if the sheet was made
// before that column existed.
function subscriberSheet_() {
  var sheet = sheet_(SHEETS.subscribers);
  if (!sheet.getRange(1, 5).getValue()) sheet.getRange(1, 5).setValue("Unsubscribed");
  return sheet;
}

function findSubscriber_(sheet, email) {
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var emails = sheet.getRange(2, 2, last - 1, 1).getValues();
  for (var i = 0; i < emails.length; i++) {
    if (String(emails[i][0]).trim().toLowerCase() === email) return i + 2;
  }
  return 0;
}

// A code in each unsubscribe link, so nobody can unsubscribe someone else.
function unsubscribeToken_(email) {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty("NEWSLETTER_SECRET");
  if (!secret) {
    secret = Utilities.getUuid() + Utilities.getUuid();
    props.setProperty("NEWSLETTER_SECRET", secret);
  }
  var sig = Utilities.computeHmacSha256Signature(String(email).toLowerCase(), secret);
  return Utilities.base64EncodeWebSafe(sig).replace(/=+$/, "").slice(0, 24);
}

// ---------- Sending notices to subscribers ----------

// Notices older than this are never sent, even if ticked (for example if
// someone ticks the box on an old notice by mistake).
var NEWSLETTER_MAX_AGE_DAYS = 14;
// Daily emails kept back for registration and volunteer confirmations.
var NEWSLETTER_QUOTA_RESERVE = 20;
// Stop well before Apps Script's 6-minute limit; the next run carries on.
var NEWSLETTER_TIME_LIMIT_MS = 4.5 * 60 * 1000;

/**
 * Runs every 15 minutes (setup() creates the timer). Loads the ticked notices
 * from the live site, and emails each subscriber every notice they haven't
 * had yet. Progress is kept in the "Newsletter sends" tab, so if Google's daily
 * email limit is reached it simply carries on the next day.
 */
function sendNewsletters() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return; // the previous run is still going
  try {
    var res = UrlFetchApp.fetch(siteUrl_() + "/assets/newsletter.json?t=" + Date.now(), { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) {
      console.warn("Could not load newsletter.json: HTTP " + res.getResponseCode());
      return;
    }
    var notices = JSON.parse(res.getContentText()).notices || [];
    var today = Utilities.formatDate(new Date(), "America/New_York", "yyyy-MM-dd");
    var oldest = daysBefore_(today, NEWSLETTER_MAX_AGE_DAYS);
    var started = Date.now();
    // Oldest first, so notices go out in the order they were posted.
    notices.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
    for (var i = 0; i < notices.length; i++) {
      var n = notices[i];
      if (!n || !n.id || !n.title || n.date < oldest || n.date > today) continue;
      if (!sendNotice_(n, started)) break; // out of time or out of email quota
    }
  } finally {
    lock.releaseLock();
  }
}

// Returns false if it had to stop early.
function sendNotice_(notice, started) {
  var log = sheet_(SHEETS.sends);
  var logRow = 0;
  var last = log.getLastRow();
  if (last > 1) {
    var ids = log.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) if (String(ids[i][0]) === notice.id) logRow = i + 2;
  }
  if (logRow && log.getRange(logRow, 5).getValue()) return true; // already finished

  var subs = subscriberSheet_();
  if (!logRow) {
    log.appendRow([notice.id, clean_(notice.title, 200), new Date(), 0, "", 2]);
    logRow = log.getLastRow();
    // One copy to the school, as a record that it went out.
    try {
      MailApp.sendEmail({
        to: schoolEmail_(),
        name: "WCS website",
        subject: "Sending to subscribers: " + notice.title,
        htmlBody: "<p>This notice is being emailed to the newsletter subscribers now. Progress is in the “Newsletter sends” tab of the registration sheet.</p><hr>" +
          noticeHtml_(notice, ""),
      });
    } catch (err) {
      console.warn("School copy of the newsletter failed: " + err);
    }
  }

  var sent = Number(log.getRange(logRow, 4).getValue()) || 0;
  var next = Number(log.getRange(logRow, 6).getValue()) || 2;
  var lastSub = subs.getLastRow();
  var done = true;
  for (var r = next; r <= lastSub; r++) {
    if (Date.now() - started > NEWSLETTER_TIME_LIMIT_MS || MailApp.getRemainingDailyQuota() <= NEWSLETTER_QUOTA_RESERVE) {
      next = r;
      done = false;
      break;
    }
    var row = subs.getRange(r, 2, 1, 4).getValues()[0]; // Email, Name, Source, Unsubscribed
    var email = String(row[0]).trim().toLowerCase();
    next = r + 1;
    if (!isEmail_(email) || row[3]) continue;
    try {
      MailApp.sendEmail({
        to: email,
        replyTo: schoolEmail_(),
        name: "Westwood Chinese School",
        subject: notice.title + (notice.titleZh ? " · " + notice.titleZh : ""),
        htmlBody: noticeHtml_(notice, siteUrl_() + "/unsubscribe/?e=" + encodeURIComponent(email) + "&t=" + unsubscribeToken_(email)),
      });
      sent++;
    } catch (err) {
      // Usually the daily limit. Try this subscriber again next time.
      console.warn("Newsletter email failed: " + err);
      next = r;
      done = false;
      break;
    }
    if (sent % 20 === 0) {
      log.getRange(logRow, 4).setValue(sent);
      log.getRange(logRow, 6).setValue(next);
    }
  }
  log.getRange(logRow, 4).setValue(sent);
  log.getRange(logRow, 6).setValue(next);
  if (done) log.getRange(logRow, 5).setValue(new Date());
  return done;
}

function noticeHtml_(notice, unsubscribeUrl) {
  var site = siteUrl_();
  // Links and pictures in the notice point at the site, e.g. /assets/img/x.jpg.
  var body = String(notice.html || "").replace(/(\s(?:src|href))="\/(?!\/)/g, '$1="' + site + "/");
  var url = site + notice.url;
  return "<div style='font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#1f1c1a;max-width:620px'>" +
    "<p style='color:#b3171c;font-weight:bold;margin:0 0 4px'>Westwood Chinese School · 威斯伍中文学校</p>" +
    "<h1 style='font-family:Georgia,serif;font-size:24px;line-height:1.25;margin:0 0 4px'>" + esc_(notice.title) + "</h1>" +
    (notice.titleZh ? "<p style='font-size:18px;margin:0 0 4px'>" + esc_(notice.titleZh) + "</p>" : "") +
    "<p style='color:#57504a;margin:0 0 16px'>" + longDate_(notice.date) + "</p>" +
    "<div>" + body.replace(/<img /g, "<img style='max-width:100%;height:auto' ") + "</div>" +
    "<p style='margin-top:24px'><a href='" + esc_(url) + "'>Read this notice on the website</a></p>" +
    "<hr style='border:0;border-top:1px solid #ddd3c4;margin:24px 0 12px'>" +
    "<p style='font-size:13px;color:#57504a'>You get this email because you signed up for school notices on the Westwood Chinese School website. " +
    "Reply to this email to reach the school." +
    (unsubscribeUrl ? " <a href='" + esc_(unsubscribeUrl) + "'>Unsubscribe</a> · <a href='" + esc_(unsubscribeUrl) + "'>退订</a>" : "") +
    "</p></div>";
}

function daysBefore_(iso, days) {
  var d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

// ---------- Volunteers and teachers ----------

function volunteer_(data) {
  var v = {
    first: clean_(data.firstName, 80), last: clean_(data.lastName, 80), zh: clean_(data.chineseName, 50),
    email: clean_(data.email, 200).toLowerCase(), phone: clean_(data.phone, 30),
    role: VOLUNTEER_ROLES[data.role] || "", children: clean_(data.children, 200),
    experience: clean_(data.experience, 1000), languages: clean_(data.languages, 100),
    message: clean_(data.message, 1000),
  };
  var pick = function (list, allowed) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(allowed, k) && out.indexOf(allowed[k]) < 0) out.push(allowed[k]);
    });
    return out;
  };
  v.interests = pick(data.interests, VOLUNTEER_INTERESTS);
  v.times = pick(data.availability, VOLUNTEER_TIMES);

  var errors = [];
  if (!v.first || !v.last) errors.push("Please enter your first and last name.");
  if (!isEmail_(v.email)) errors.push("Please enter a valid email address.");
  if (!v.interests.length) errors.push("Please choose at least one way you’d like to help.");
  if (errors.length) return { ok: false, errors: errors };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var row;
  try {
    var sheet = sheet_(SHEETS.volunteers);
    sheet.appendRow([
      new Date(), "New", v.first, v.last, v.zh, v.email, text_(v.phone), v.role, v.children,
      v.interests.join(", "), v.experience, v.times.join(", "), v.languages, v.message,
    ]);
    row = sheet.getLastRow();
  } finally {
    lock.releaseLock();
  }

  // Saved already, so a failed email only flags the row (as for registrations).
  var emailSent = true;
  try {
    sendVolunteerEmails_(v);
  } catch (err) {
    emailSent = false;
    console.error("Volunteer email not sent: " + (err && err.message ? err.message : err));
    try {
      var sheet2 = sheet_(SHEETS.volunteers);
      if (sheet2.getRange(row, 6).getValue() === v.email) sheet2.getRange(row, 2).setValue("New (email not sent)");
    } catch (e2) { /* the row is saved either way */ }
  }
  return { ok: true, emailSent: emailSent };
}

function sendVolunteerEmails_(v) {
  var item = function (label, value) {
    return value ? "<tr><td style='padding:2px 12px 2px 0;vertical-align:top'><strong>" + label + "</strong></td><td>" + esc_(value) + "</td></tr>" : "";
  };
  var details =
    "<table style='border-collapse:collapse'>" +
    item("Name", v.first + " " + v.last + (v.zh ? " (" + v.zh + ")" : "")) +
    item("Email", v.email) + item("Phone", v.phone) + item("Connection", v.role) +
    item("Children at WCS", v.children) + item("Would like to help with", v.interests.join(", ")) +
    item("Subjects or experience", v.experience) + item("Available", v.times.join(", ")) +
    item("Languages", v.languages) + item("Message", v.message) +
    "</table>";
  var wrap = function (inner) {
    return "<div style='font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f1c1a;max-width:620px'>" + inner + "</div>";
  };
  MailApp.sendEmail({
    to: schoolEmail_(),
    replyTo: v.email,
    name: "WCS website",
    subject: "New volunteer: " + v.first + " " + v.last + " (" + v.interests.join(", ") + ")",
    htmlBody: wrap("<p>Someone signed up to volunteer or teach. It is saved in the Volunteers sheet. Reply to this email to answer them.</p>" + details),
  });
  MailApp.sendEmail({
    to: v.email,
    replyTo: schoolEmail_(),
    name: "Westwood Chinese School",
    subject: "Thank you for offering to help at Westwood Chinese School",
    htmlBody: wrap(
      "<p>Dear " + esc_(v.first) + ",</p>" +
      "<p>Thank you for offering to help at Westwood Chinese School. Someone from the school will be in touch soon. " +
      "Here is what you sent us:</p>" + details +
      "<p>If anything changes, just reply to this email.</p>" +
      "<p lang='zh'>感谢您愿意为威斯伍中文学校出力！学校会尽快与您联系。如有变动，请直接回复此邮件。</p>" +
      "<p>Westwood Chinese School<br>威斯伍中文学校</p>"
    ),
  });
}

// ---------- Registration ----------

function register_(data) {
  var g = data.family || {};
  var errors = [];

  var g1 = {
    zh: clean_(g.g1Chinese, 50), first: clean_(g.g1First, 80), last: clean_(g.g1Last, 80),
    email: clean_(g.g1Email, 200).toLowerCase(),
  };
  var g2 = {
    zh: clean_(g.g2Chinese, 50), first: clean_(g.g2First, 80), last: clean_(g.g2Last, 80),
    email: clean_(g.g2Email, 200).toLowerCase(),
  };
  if (!g1.first || !g1.last) errors.push("Guardian 1’s first and last name are required.");
  if (!isEmail_(g1.email)) errors.push("Guardian 1 needs a valid email address.");
  if (g2.email && !isEmail_(g2.email)) errors.push("Guardian 2’s email address isn’t valid.");

  var addr = {
    street: clean_(g.address, 200), city: clean_(g.city, 80), state: clean_(g.state, 30),
    zip: clean_(g.zip, 15), home: clean_(g.homePhone, 30), cell: clean_(g.cellPhone, 30),
  };
  if (!addr.street || !addr.city || !addr.state || !addr.zip) errors.push("A full mailing address is required.");
  if (!addr.cell && !addr.home) errors.push("At least one phone number is required.");

  var raw = Array.isArray(data.students) ? data.students.slice(0, 8) : [];
  var students = [];
  for (var i = 0; i < raw.length; i++) {
    var s = raw[i] || {};
    var st = {
      chinese: clean_(s.chineseName, 50), firstName: clean_(s.firstName, 80), lastName: clean_(s.lastName, 80),
      gender: clean_(s.gender, 20), birthDate: clean_(s.birthDate, 10), grade: clean_(s.grade, 20),
      language: clean_(s.language, 80), activity1: clean_(s.activity1, 80), activity2: clean_(s.activity2, 80),
      dance: clean_(s.dance, 80),
    };
    if (!st.firstName || !st.lastName) errors.push("Every student needs a first and last name.");
    students.push(st);
  }
  if (!students.length) errors.push("Add at least one student.");

  if (data.agree !== true || !clean_(data.signature, 120)) {
    errors.push("Please agree to the terms and type your full name to sign.");
  }

  var catalog = catalog_();
  var today = Utilities.formatDate(new Date(), "America/New_York", "yyyy-MM-dd");
  var q = WCSFees.quote(catalog, { students: students }, today);
  errors = errors.concat(q.problems);
  if (errors.length) return { ok: false, errors: errors };

  var names = {};
  for (var n = 0; n < catalog.options.length; n++) {
    var o = catalog.options[n];
    names[o.id] = o.name + (o.level ? " (" + o.level + ")" : "") + ", " + o.time;
  }
  var label = function (id) { return id ? names[id] || id : ""; };

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var id, familyRow;
  try {
    id = nextId_(catalog.schoolYear);
    var now = new Date();
    var families = sheet_(SHEETS.families);
    families.appendRow([
      now, id, catalog.schoolYear, "New",
      yes_(g.newFamily), yes_(g.newAddress), yes_(g.staff), yes_(g.parentRep),
      g1.zh, g1.first, g1.last, g1.email, g2.zh, g2.first, g2.last, g2.email,
      addr.street, addr.city, addr.state, text_(addr.zip), text_(addr.home), text_(addr.cell),
      students.length, q.tuition, q.discount, q.parentDuty, q.registrationFee,
      q.total, q.payTeacher, yes_(data.noPhotos), clean_(data.signature, 120), clean_(data.notes, 1000),
    ]);
    familyRow = families.getLastRow();
    var sheet = sheet_(SHEETS.students);
    for (var k = 0; k < students.length; k++) {
      var t = students[k];
      sheet.appendRow([
        now, id, g1.last, g1.email,
        t.chinese, t.firstName, t.lastName, t.gender, text_(t.birthDate), text_(t.grade),
        label(t.language), label(t.activity1), label(t.activity2), label(t.dance),
        q.students[k].tuition, q.students[k].teacherPaid,
      ]);
    }
  } finally {
    lock.releaseLock();
  }

  // The registration is already saved, so a failed email (for example the
  // daily sending limit) must not show the family an error: they would
  // submit again and create a duplicate. Flag the row for staff instead.
  var emailSent = true;
  try {
    sendEmails_(id, g1, g2, students, q, catalog, catalog.firstDay && today > catalog.firstDay);
  } catch (err) {
    emailSent = false;
    console.error("Confirmation email for " + id + " not sent: " + (err && err.message ? err.message : err));
    try {
      var cell = sheet_(SHEETS.families).getRange(familyRow, 4);
      if (sheet_(SHEETS.families).getRange(familyRow, 2).getValue() === id) cell.setValue("New (email not sent)");
    } catch (e2) { /* the row is saved either way */ }
  }
  return { ok: true, id: id, quote: q, emailSent: emailSent };
}

// Loads the current classes and fees from the website (cached for 10 minutes).
function catalog_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get("catalog");
  if (hit) return JSON.parse(hit);
  var res = UrlFetchApp.fetch(siteUrl_() + "/assets/registration-data.json", { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error("Could not load class data: HTTP " + res.getResponseCode());
  var text = res.getContentText();
  cache.put("catalog", text, 600);
  return JSON.parse(text);
}

function nextId_(schoolYear) {
  var props = PropertiesService.getScriptProperties();
  var key = "COUNTER_" + schoolYear;
  var n = Number(props.getProperty(key) || 0) + 1;
  props.setProperty(key, String(n));
  var yy = String(schoolYear).replace(/[^0-9]/g, "");
  return "WCS-" + yy.slice(2, 4) + yy.slice(-2) + "-" + ("000" + n).slice(-4);
}

// ---------- Email ----------

function sendEmails_(id, g1, g2, students, q, catalog, midYear) {
  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  var rows = "";
  for (var i = 0; i < q.students.length; i++) {
    var s = q.students[i];
    rows += "<tr><td colspan='2' style='padding-top:12px'><strong>" + esc_(s.name) + "</strong></td></tr>";
    for (var j = 0; j < s.lines.length; j++) {
      var l = s.lines[j];
      rows += "<tr><td>" + esc_(l.name + (l.level ? " (" + l.level + ")" : "") + ", " + l.time) +
        (l.payTo === "teacher" ? " <em>(paid to the dance teacher)</em>" : "") +
        "</td><td style='text-align:right'>" + money(l.fee) + "</td></tr>";
    }
  }
  var line = function (label, amount) {
    return "<tr><td>" + label + "</td><td style='text-align:right'>" + amount + "</td></tr>";
  };
  var totals =
    line("Tuition", money(q.tuition)) +
    (q.discount ? line("Family discount", "−" + money(q.discount)) : "") +
    line("Parent duty fee (to WCS PTO)", money(q.parentDuty)) +
    line("Registration fee", money(q.registrationFee) + (q.registrationFeeWaivable ? " (waived if paid in full by " + longDate_(catalog.fees.earlyDeadline) + ")" : "")) +
    "<tr><td><strong>Total</strong></td><td style='text-align:right'><strong>" + money(q.total) + "</strong></td></tr>" +
    (q.payTeacher ? line("Chinese dance, paid directly to the dance teacher", money(q.payTeacher)) : "");

  var site = siteUrl_();
  var html =
    "<div style='font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f1c1a;max-width:620px'>" +
    "<p>Dear " + esc_(g1.first) + ",</p>" +
    "<p>Thank you for registering with Westwood Chinese School for " + esc_(catalog.schoolYear) +
    ". Your registration ID is <strong>" + id + "</strong>.</p>" +
    "<table style='border-collapse:collapse;width:100%'>" + rows + "<tr><td colspan='2'><hr></td></tr>" + totals + "</table>" +
    (midYear ? "<p><strong>Joining mid-year:</strong> the school year has already started, so your tuition will be prorated. " +
      "We will email you the adjusted amount; please wait for it before paying.</p>" : "") +
    "<h3 style='margin-top:24px'>How to pay</h3>" +
    "<p><strong>Tuition and registration fee</strong> (payable to WCS): Zelle <strong>westwoodcs.pay@gmail.com</strong> (preferred), " +
    "Venmo <strong>@westwoodcs</strong>, or a check payable to <em>WCS</em> mailed to P.O. Box 857, Westwood, MA 02090.</p>" +
    "<p><strong>Parent duty fee</strong> (payable to WCS PTO, separately): Zelle <strong>westwoodcs.pto@gmail.com</strong>, " +
    "Venmo <strong>@westwoodcs</strong>, or a separate check payable to <em>WCS PTO</em>.</p>" +
    "<p>Please include your registration ID <strong>" + id + "</strong> in the payment note.</p>" +
    "<p>Next: <a href='https://www.signupgenius.com/go/20F0D4FADA82BA6FB6-westwood1'>sign up for a parent duty Sunday</a>, " +
    "and bring the textbook fee to your language teacher on the first day. Full details: <a href='" + site + "/registration/'>" + site + "/registration/</a></p>" +
    "<p>To change a class, email registrar@westwoodcs.org with the student’s name and the change.</p>" +
    "<p>Westwood Chinese School<br>威斯伍中文学校</p></div>";

  var to = [g1.email];
  if (g2.email && g2.email !== g1.email) to.push(g2.email);
  MailApp.sendEmail({
    to: to.join(","),
    replyTo: schoolEmail_(),
    name: "Westwood Chinese School",
    subject: "WCS registration " + id + " received",
    htmlBody: html,
  });
  MailApp.sendEmail({
    to: schoolEmail_(),
    replyTo: g1.email,
    name: "WCS website",
    subject: "New registration " + id + ": " + g1.first + " " + g1.last + " (" + students.length + " student" + (students.length === 1 ? "" : "s") + ", " + money(q.total) + ")",
    htmlBody: "<p>A new registration was submitted. It is saved in the Registrations sheet.</p>" + html,
  });
}

// ---------- Helpers ----------

function sheet_(def) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(def.name);
  if (!sheet) {
    sheet = ss.insertSheet(def.name);
    sheet.appendRow(def.headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, def.headers.length).setFontWeight("bold");
  }
  return sheet;
}

// Run from the editor after pasting in new code: creates any missing tabs and
// the 15-minute timer that sends notices to subscribers. Safe to run again.
function setup() {
  sheet_(SHEETS.families);
  sheet_(SHEETS.students);
  subscriberSheet_();
  sheet_(SHEETS.sends);
  sheet_(SHEETS.volunteers);
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "sendNewsletters") return;
  }
  ScriptApp.newTrigger("sendNewsletters").timeBased().everyMinutes(15).create();
}

function clean_(v, max) {
  if (v === null || v === undefined) return "";
  var s = String(v).replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  // Stop values being treated as spreadsheet formulas.
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s.slice(0, max || 200);
}
function longDate_(iso) {
  var m = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var p = String(iso).split("-");
  return p.length === 3 ? m[Number(p[1]) - 1] + " " + Number(p[2]) + ", " + p[0] : iso;
}
function text_(v) { return v ? "'" + String(v).replace(/^'/, "") : ""; }
function yes_(v) { return v === true || v === "yes" || v === "on" ? "Yes" : ""; }
function isEmail_(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v || ""); }
function esc_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
