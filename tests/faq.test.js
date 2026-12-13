// Checks that typical parent questions find the right answer in the
// "Questions? 问答" helper. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import faq from "../src/_data/faq.js";
import { index, search } from "../src/assets/js/faq-search.js";

const indexed = index(faq);
const top = (q) => search(indexed, q)[0]?.id;

const cases = {
  "how much is tuition": "tuition",
  "what does it cost": "tuition",
  "学费多少钱": "tuition",
  "how do I sign up": "register",
  "how to register my kid": "register",
  "怎么报名": "register",
  "what time are classes": "when",
  "几点上课": "when",
  "where do we park": "where",
  "学校地址在哪里": "where",
  "is there school on thanksgiving": "closed",
  "snow day": "closed",
  "哪天停课": "closed",
  "when is the first day of school": "dates",
  "什么时候开学": "dates",
  "can I pay with venmo": "pay",
  "怎么付款": "pay",
  "refund if we withdraw": "refund",
  "退费": "refund",
  "switch my daughter to another class": "change",
  "换班": "change",
  "discount for siblings": "discount",
  "三个孩子有优惠吗": "discount",
  "my son is 3, can he come": "age",
  "孩子几岁可以上": "age",
  "we don't speak mandarin at home": "which-chinese",
  "马立平还是双语班": "which-chinese",
  "math or chess classes": "enrichment",
  "classes for parents": "adults",
  "dance": "dance",
  "民族舞": "dance",
  "what is parent duty": "duty",
  "家长值班": "duty",
  "which room is my child in": "classroom",
  "textbook": "books",
  "课本": "books",
  "wechat group": "wechat",
  "微信群": "wechat",
  "emails in junk folder": "spam",
  "unsubscribe": "unsubscribe",
  "I want to teach": "volunteer",
  "donate": "donate",
  "捐款": "donate",
  "phone number": "contact",
  "is registration fee waived": "regfee",
  "join in january": "late",
  "chinese new year": "events",
  "add to google calendar": "calendar-sub",
  "pick up after class": "pickup",
};

for (const [q, id] of Object.entries(cases)) {
  test(`"${q}" finds ${id}`, () => assert.equal(top(q), id));
}

test("unrelated questions find nothing", () => {
  for (const q of ["who won the football game", "bitcoin", "", "   "]) {
    assert.deepEqual(search(indexed, q), [], q);
  }
});

test("every entry is complete", () => {
  const ids = new Set();
  for (const e of faq) {
    for (const k of ["id", "q", "qZh", "a", "aZh"]) assert.ok(e[k], `${e.id} ${k}`);
    assert.ok(e.link?.url?.startsWith("/") && e.link.label && e.link.labelZh, `${e.id} link`);
    assert.ok(!/undefined|NaN|\$\{/.test(JSON.stringify(e)), `${e.id} has a broken value`);
    assert.ok(!ids.has(e.id), `duplicate ${e.id}`);
    ids.add(e.id);
  }
});
