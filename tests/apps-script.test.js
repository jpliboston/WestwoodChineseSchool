// Runs apps-script/Code.gs and Fees.gs in Node with fake Google services,
// so the registration back end can be tested without a Google account.
// Run with: npm test   (needs a built site: npm run build)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createHmac, randomUUID } from "node:crypto";

const catalogText = readFileSync("_site/assets/registration-data.json", "utf8");

function load({ today = "2026-12-13", mailFails = false, newsletter = { notices: [] }, quota = 100 } = {}) {
  const sheets = {};
  const mails = [];
  const props = {};
  const ctx = {
    console,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k in props ? props[k] : null),
        setProperty: (k, v) => { props[k] = v; },
      }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: () => null, put() {} }) },
    UrlFetchApp: {
      fetch: (url) => ({
        getResponseCode: () => 200,
        getContentText: () => (/newsletter\.json/.test(url) ? JSON.stringify(newsletter) : catalogText),
      }),
    },
    Utilities: {
      formatDate: () => today,
      getUuid: () => randomUUID(),
      computeHmacSha256Signature: (value, key) => [...createHmac("sha256", key).update(value).digest()],
      base64EncodeWebSafe: (bytes) => Buffer.from(bytes).toString("base64url"),
    },
    ScriptApp: {
      triggers: [],
      getProjectTriggers() { return this.triggers.map((h) => ({ getHandlerFunction: () => h })); },
      newTrigger(h) {
        const t = this;
        return { timeBased: () => ({ everyMinutes: () => ({ create: () => t.triggers.push(h) }) }) };
      },
    },
    MailApp: {
      sendEmail: (m) => {
        if (mailFails || quota <= 0) throw new Error("Service invoked too many times for one day: email.");
        quota--;
        mails.push(m);
      },
      getRemainingDailyQuota: () => quota,
      setQuota: (q) => { quota = q; },
    },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (t) => ({ setMimeType: () => ({ text: t }) }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (n) => sheets[n] || null,
        insertSheet: (n) => {
          const rows = [];
          return (sheets[n] = {
            rows,
            appendRow: (r) => rows.push(r),
            setFrozenRows() {},
            getRange: (r, c, nr, nc) => ({
              setFontWeight() {},
              getValue: () => rows[r - 1][c - 1],
              setValue: (v) => { rows[r - 1][c - 1] = v; },
              getValues: () => rows.slice(r - 1, r - 1 + (nr || 1)).map((row) => {
                const out = row.slice(c - 1, c - 1 + (nc || 1));
                while (out.length < (nc || 1)) out.push("");
                return out;
              }),
            }),
            getLastRow: () => rows.length,
          });
        },
      }),
    },
  };
  vm.createContext(ctx);
  vm.runInContext(readFileSync("apps-script/Fees.gs", "utf8") + "\nthis.WCSFees = WCSFees;", ctx);
  vm.runInContext(readFileSync("apps-script/Code.gs", "utf8"), ctx);
  const post = (body) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).text);
  return { post, sheets, mails, ctx };
}

const family = {
  g1First: "Mei", g1Last: "Chen", g1Email: "mei@example.com", g1Chinese: "陈美",
  address: "1 Main St", city: "Westwood", state: "MA", zip: "02090", cellPhone: "617-555-0100",
  newFamily: true,
};
const kid = (first, extra = {}) => ({ firstName: first, lastName: "Chen", language: "mlp-3", ...extra });
const valid = (students, extra = {}) => ({
  action: "register", family, students, agree: true, signature: "Mei Chen", ...extra,
});

test("records a registration, recalculates fees and emails the family and school", () => {
  const { post, sheets, mails } = load();
  const res = post(valid([kid("Amy", { activity1: "amc-8" }), kid("Ben", { dance: "chinese-dance--intermediate" })]));
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.id, "WCS-2627-0001");
  // 780 + 540 for Amy, 780 for Ben (dance is paid to the teacher), $50 parent duty,
  // $50 registration fee because it's after July 31.
  assert.equal(res.quote.tuition, 2100);
  assert.equal(res.quote.payTeacher, 800);
  assert.equal(res.quote.total, 2200);
  const fam = sheets.Registrations.rows;
  assert.equal(fam.length, 2); // header + 1
  assert.equal(fam[1][1], "WCS-2627-0001");
  assert.equal(sheets.Students.rows.length, 3); // header + 2 students
  assert.match(sheets.Students.rows[1][11], /^AMC 8, 11:30/);
  assert.equal(mails.length, 2);
  assert.equal(mails[0].to, "mei@example.com");
  assert.match(mails[0].htmlBody, /WCS-2627-0001/);
  assert.equal(mails[1].to, "help@westwoodcs.org");
});

test("ids count up", () => {
  const { post } = load();
  post(valid([kid("Amy")]));
  assert.equal(post(valid([kid("Amy")])).id, "WCS-2627-0002");
});

test("family discount: 10% off third, 20% off fourth, applied to lowest tuition", () => {
  const { post } = load();
  const res = post(valid([
    kid("A", { activity1: "amc-10", activity2: "amc-8" }), // 1860
    kid("B", { activity1: "drawing" }), // 1320
    kid("C"), // 780 -> 10%
    kid("D", { language: "", activity1: "drawing" }), // 540 -> 20%
  ]));
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.quote.discount, Math.floor(780 * 0.1 + 540 * 0.2));
});

test("registration fee waived on or before the early deadline", () => {
  const { post } = load({ today: "2026-07-31" });
  const res = post(valid([kid("Amy")]));
  assert.equal(res.quote.registrationFee, 0);
  assert.equal(res.quote.registrationFeeWaivable, true);
});

test("parent duty fee waived when only adult classes are chosen", () => {
  const { post } = load();
  const res = post(valid([{ firstName: "Mei", lastName: "Chen", activity1: "yoga-zumba", language: "bilingual-adult" }]));
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.quote.parentDuty, 0);
});

test("rejects classes at the same time", () => {
  const { post, sheets } = load();
  const res = post(valid([kid("Amy", { activity1: "amc-10", activity2: "chess--intermediate" })]));
  assert.equal(res.ok, false);
  assert.match(res.errors.join(" "), /same time/);
  assert.equal(sheets.Registrations, undefined);
});

test("rejects a language class plus an early adult class", () => {
  const { post } = load();
  const res = post(valid([kid("Amy", { activity1: "yoga-zumba" })]));
  assert.equal(res.ok, false);
});

test("rejects missing signature, bad email and unknown classes", () => {
  const { post } = load();
  const res = post({
    action: "register",
    family: { ...family, g1Email: "not-an-email" },
    students: [kid("Amy", { activity1: "made-up" })],
    agree: false,
  });
  assert.equal(res.ok, false);
  const msg = res.errors.join(" ");
  assert.match(msg, /valid email/);
  assert.match(msg, /agree/);
  assert.match(msg, /unknown class/);
});

test("spreadsheet formulas are neutralised", () => {
  const { post, sheets } = load();
  post(valid([kid("=HYPERLINK(\"x\")")]));
  assert.equal(sheets.Students.rows[1][5].startsWith("'="), true);
});

test("honeypot submissions are dropped silently", () => {
  const { post, sheets, mails } = load();
  assert.equal(post({ ...valid([kid("Amy")]), website: "spam.example" }).ok, true);
  assert.equal(sheets.Registrations, undefined);
  assert.equal(mails.length, 0);
});

test("newsletter sign-up saves once per email", () => {
  const { post, sheets } = load();
  assert.equal(post({ action: "subscribe", email: "A@Example.com" }).ok, true);
  assert.equal(post({ action: "subscribe", email: "a@example.com" }).already, true);
  assert.equal(sheets.Newsletter.rows.length, 2);
  assert.equal(post({ action: "subscribe", email: "nope" }).ok, false);
});

test("mid-year registrations are told tuition will be prorated", () => {
  const late = load({ today: "2026-12-13" });
  late.post(valid([kid("Amy")]));
  assert.match(late.mails[0].htmlBody, /prorated/);
  const summer = load({ today: "2026-08-15" });
  summer.post(valid([kid("Amy")]));
  assert.doesNotMatch(summer.mails[0].htmlBody, /prorated/);
});

test("Fees.gs is an exact copy of the site's fees.js", () => {
  assert.equal(readFileSync("apps-script/Fees.gs", "utf8"), readFileSync("src/assets/js/fees.js", "utf8"));
});

test("a failed confirmation email still saves the registration and reports success", () => {
  const { post, sheets, mails } = load({ mailFails: true });
  const res = post(valid([kid("Amy")]));
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(res.emailSent, false);
  assert.equal(mails.length, 0);
  assert.equal(sheets.Registrations.rows.length, 2);
  assert.equal(sheets.Registrations.rows[1][3], "New (email not sent)");
});

const volunteer = (extra = {}) => ({
  action: "volunteer", firstName: "Li", lastName: "Wang", email: "Li@Example.com", phone: "617-555-0101",
  role: "parent", interests: ["teach", "setup", "bogus"], availability: ["sun-am"],
  experience: "Taught 3rd grade Chinese", ...extra,
});

test("records a volunteer sign-up and emails the school and the volunteer", () => {
  const { post, sheets, mails } = load();
  const res = post(volunteer());
  assert.equal(res.ok, true, JSON.stringify(res));
  const rows = sheets.Volunteers.rows;
  assert.equal(rows.length, 2);
  assert.equal(rows[0][0], "Received");
  assert.equal(rows[1][5], "li@example.com");
  assert.equal(rows[1][6], "'617-555-0101");
  assert.equal(rows[1][7], "WCS parent");
  assert.equal(rows[1][9], "Teach a class, Setup and cleanup");
  assert.equal(rows[1][11], "Sunday mornings");
  assert.equal(mails.length, 2);
  assert.equal(mails[0].replyTo, "li@example.com");
  assert.equal(mails[1].to, "li@example.com");
});

test("volunteer sign-ups need a name, an email and an interest, and are guarded", () => {
  const { post, sheets, mails } = load();
  const bad = post(volunteer({ firstName: "", email: "nope", interests: ["bogus"] }));
  assert.equal(bad.ok, false);
  assert.equal(bad.errors.length, 3);
  assert.equal(sheets.Volunteers, undefined);
  // Honeypot: looks fine to the bot, saves nothing.
  assert.equal(post(volunteer({ website: "spam.example" })).ok, true);
  assert.equal(sheets.Volunteers, undefined);
  // Formula injection is neutralised and HTML is escaped in the email.
  post(volunteer({ message: "=HYPERLINK(\"http://x\")", lastName: "<b>Wang</b>" }));
  assert.equal(sheets.Volunteers.rows[1][13].charAt(0), "'");
  assert.doesNotMatch(mails[0].htmlBody, /<b>Wang/);
});

test("a failed volunteer email still saves the sign-up", () => {
  const { post, sheets } = load({ mailFails: true });
  const res = post(volunteer());
  assert.equal(res.ok, true);
  assert.equal(res.emailSent, false);
  assert.equal(sheets.Volunteers.rows[1][1], "New (email not sent)");
});

// ---------- Newsletter sending ----------

const notice = (extra = {}) => ({
  id: "/news/no-school-december-27-2026/",
  url: "/news/no-school-december-27-2026/",
  title: "No school on December 27",
  titleZh: "12月27日停课",
  date: "2026-12-12",
  html: '<p>Enjoy the break.</p><p><img src="/assets/img/news/flyer.jpg" alt=""> <a href="/calendar/">Calendar</a> <a href="https://example.com/x">x</a></p>',
  ...extra,
});
const isDate = (v) => Object.prototype.toString.call(v) === "[object Date]";
const subscribe = (post, ...emails) => emails.forEach((email) => post({ action: "subscribe", email }));
const unsubLink = (mail) => {
  const m = mail.htmlBody.match(/\/unsubscribe\/\?e=([^&]+)&amp;t=([^']+)'/);
  return { email: decodeURIComponent(m[1]), token: m[2] };
};

test("emails a ticked notice to every subscriber once, plus one copy to the school", () => {
  const app = load({ newsletter: { notices: [notice()] } });
  subscribe(app.post, "a@example.com", "b@example.com", "c@example.com");
  app.ctx.sendNewsletters();
  const toSubs = app.mails.filter((m) => m.to !== "help@westwoodcs.org");
  assert.deepEqual(toSubs.map((m) => m.to), ["a@example.com", "b@example.com", "c@example.com"]);
  assert.equal(app.mails.filter((m) => m.to === "help@westwoodcs.org").length, 1);
  const m = toSubs[0];
  assert.equal(m.subject, "No school on December 27 · 12月27日停课");
  assert.equal(m.replyTo, "help@westwoodcs.org");
  // Site-relative pictures and links become full addresses; outside links are left alone.
  assert.match(m.htmlBody, /src="https:\/\/jpliboston\.github\.io\/WestwoodChineseSchool\/assets\/img\/news\/flyer\.jpg"/);
  assert.match(m.htmlBody, /href="https:\/\/jpliboston\.github\.io\/WestwoodChineseSchool\/calendar\/"/);
  assert.match(m.htmlBody, /href="https:\/\/example\.com\/x"/);
  assert.match(m.htmlBody, /\/unsubscribe\/\?e=a%40example\.com&amp;t=/);
  const log = app.sheets["Newsletter sends"].rows;
  assert.equal(log[1][3], 3);
  assert.ok(isDate(log[1][4]), "marked finished");

  // Nothing is sent twice.
  const before = app.mails.length;
  app.ctx.sendNewsletters();
  assert.equal(app.mails.length, before);
});

test("unticked, old and future-dated notices are not sent", () => {
  const app = load({ newsletter: { notices: [notice({ date: "2026-11-20" }), notice({ id: "/news/later/", date: "2027-01-05" })] } });
  subscribe(app.post, "a@example.com");
  app.ctx.sendNewsletters();
  assert.equal(app.mails.length, 0);
  // The future-dated one goes out on its date.
  const later = load({ today: "2027-01-05", newsletter: { notices: [notice({ id: "/news/later/", date: "2027-01-05" })] } });
  subscribe(later.post, "a@example.com");
  later.ctx.sendNewsletters();
  assert.equal(later.mails.filter((m) => m.to === "a@example.com").length, 1);
});

test("the unsubscribe link works, needs the right code, and signing up again undoes it", () => {
  const app = load({ newsletter: { notices: [notice()] } });
  subscribe(app.post, "a@example.com", "b@example.com");
  app.ctx.sendNewsletters();
  const link = unsubLink(app.mails.find((m) => m.to === "a@example.com"));
  assert.equal(link.email, "a@example.com");

  assert.equal(app.post({ action: "unsubscribe", email: "b@example.com", token: link.token }).ok, false);
  assert.equal(app.post({ action: "unsubscribe", email: "a@example.com", token: "guess" }).ok, false);
  assert.equal(app.post({ action: "unsubscribe", ...link }).ok, true);
  assert.ok(isDate(app.sheets.Newsletter.rows[1][4]));
  assert.equal(app.sheets.Newsletter.rows[0][4], "Unsubscribed");

  // The next notice skips them.
  app.ctx.sendNewsletters(); // (first notice already finished)
  const next = load({ newsletter: { notices: [notice({ id: "/news/second/" })] } });
  next.sheets.Newsletter = app.sheets.Newsletter;
  next.ctx.PropertiesService.getScriptProperties().setProperty(
    "NEWSLETTER_SECRET", app.ctx.PropertiesService.getScriptProperties().getProperty("NEWSLETTER_SECRET"));
  next.ctx.sendNewsletters();
  assert.deepEqual(next.mails.filter((m) => m.to !== "help@westwoodcs.org").map((m) => m.to), ["b@example.com"]);

  // Signing up again puts them back on the list.
  assert.equal(app.post({ action: "subscribe", email: "A@example.com" }).ok, true);
  assert.equal(app.sheets.Newsletter.rows[1][4], "");
  assert.equal(app.sheets.Newsletter.rows.length, 3, "no duplicate row");
});

test("stops at the daily email limit, keeping some back for registrations, and carries on later", () => {
  const app = load({ newsletter: { notices: [notice()] }, quota: 24 });
  const emails = Array.from({ length: 10 }, (_, i) => `p${i}@example.com`);
  subscribe(app.post, ...emails);
  app.ctx.sendNewsletters();
  // 24 - 1 school copy = 23; stops when 20 are left, so 3 subscribers today.
  const got = () => app.mails.filter((m) => m.to !== "help@westwoodcs.org").map((m) => m.to);
  assert.deepEqual(got(), emails.slice(0, 3));
  assert.equal(app.sheets["Newsletter sends"].rows[1][4], "", "not finished");

  app.ctx.MailApp.setQuota(100); // the next day
  app.ctx.sendNewsletters();
  assert.deepEqual(got(), emails, "everyone exactly once, in order");
  assert.equal(app.mails.filter((m) => m.to === "help@westwoodcs.org").length, 1);
});

test("setup creates the tabs and one 15-minute timer, and is safe to run twice", () => {
  const app = load();
  app.ctx.setup();
  app.ctx.setup();
  assert.deepEqual([...app.ctx.ScriptApp.triggers], ["sendNewsletters"]);
  assert.ok(app.sheets["Newsletter sends"]);
  assert.deepEqual([...app.sheets.Newsletter.rows[0]], ["Received", "Email", "Name", "Source", "Unsubscribed"]);
});
