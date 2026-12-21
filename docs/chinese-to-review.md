# Chinese text to check

Claude translated the Chinese below in December 2026. Please ask a native speaker at the
school to read it and fix anything that sounds unnatural. Each place is also marked in the
source with a comment that says "translated by Claude".

| Where | File |
| --- | --- |
| Home page: Chinese paragraph under the English introduction | `src/index.njk` |
| Registration and fees: "中文摘要" box at the top | `src/registration.njk` |
| For families: "中文摘要" box at the top | `src/families.njk` |
| Online registration form: every field label, the page intro, buttons and the "Your total" box | `src/register.njk` |
| Online registration form: error messages, "学生 1", "提交中…" | `src/assets/js/register.js` |
| Calendar: "Add to your calendar" section | `src/calendar.njk` |
| Volunteer or teach page: page intro, every field label and choice, the thank-you message | `src/volunteer.njk` |
| Volunteer or teach page: error messages | `src/assets/js/volunteer.js` |
| Volunteer thank-you email: the Chinese line | `apps-script/Code.gs` |
| For families: "志愿者和老师" line in the 中文摘要 box | `src/families.njk` |
| "Questions 问答" helper: every Chinese question and answer (qZh, aZh, labelZh) | `src/_data/faq.js` |
| "Questions 问答" helper: button, title, "没有找到答案" message | `src/_includes/ask.njk`, `src/assets/js/faq.js` |
| Unsubscribe page: title, the question, the help text, "已退订" | `src/unsubscribe.njk`, `src/assets/js/unsubscribe.js` |
| Notice emails: "退订" link in the footer | `apps-script/Code.gs` |

Words worth a second look: 选填 / 必填 (optional / required), 兴趣课 (enrichment class),
家长值班 (parent duty), 多子女优惠 (family discount), 减免 (discount), 助教 (teaching
assistant), 代课老师 (substitute teacher).

The error messages that come from the fee calculator itself (for example "meet at the same
time") are still English only, because the same code runs in the Google Apps Script and
changing it means redeploying the script.

When the check is done, delete the "translated by Claude" comments and this file.
