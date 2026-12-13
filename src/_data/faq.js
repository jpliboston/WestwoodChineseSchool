// Questions and answers for the "Questions? 问答" helper on every page.
// Facts such as fees and dates come from site.json, classes.json and
// calendar.json, so the answers stay right when those files change.
//
// To add a question: copy an entry below and change it.
//   q / qZh    the question, in English and Chinese
//   a / aZh    the answer (HTML; links can start with "/" for pages on this site)
//   keys       extra words people might type (English or Chinese)
//   link       the page with the full details
// The Chinese was translated by Claude; please have a native speaker check it
// (docs/chinese-to-review.md).
import { readFileSync } from "node:fs";

const read = (f) => JSON.parse(readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
const site = read("site.json");
const classes = read("classes.json");
const calendar = read("calendar.json");

const money = (n) => `$${Number(n).toLocaleString("en-US")}`;
const parse = (d) => new Date(`${d}T12:00:00Z`);
const longDate = (d) =>
  parse(d).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" });
const zhDate = (d) => {
  const x = parse(d);
  return `${x.getUTCFullYear()}年${x.getUTCMonth() + 1}月${x.getUTCDate()}日`;
};
const mail = (e) => `<a href="mailto:${e}">${e}</a>`;
const fees = classes.fees;

const langFee = classes.language.heritage.classes[0].fee;
const apFee = classes.language.other.classes.find((c) => c.id === "ap-chinese").fee;
const enrichFees = classes.kids.flatMap((c) => c.sections.map((s) => s.fee));
const enrichMin = Math.min(...enrichFees);
const enrichMax = Math.max(...enrichFees);
const enrichNames = classes.kids.map((c) => c.name).join(", ");
const enrichNamesZh = classes.kids.map((c) => c.nameZh || c.name).join("、");
const adultNames = classes.adults.map((c) => c.name).join(", ");
const adultNamesZh = classes.adults.map((c) => c.nameZh || c.name).join("、");
const danceFees = classes.dance.sections.map((s) => s.fee);

const closed = calendar.dates.filter((d) => d.type === "closed");
const events = calendar.dates.filter((d) => d.type === "event");
const makeup = calendar.dates.find((d) => d.type === "makeup");

export default [
  {
    id: "age",
    q: "How old does my child need to be?",
    qZh: "孩子几岁可以上学？",
    a: "The recommended minimum age is 4 by October 1, for kindergarten-level classes. Children must be toilet trained. Other classes, including enrichment, start at age 5.",
    aZh: "幼儿班建议 10 月 1 日前满 4 岁，并且能自己上厕所。其他课程（包括兴趣课）5 岁起。",
    keys: ["minimum age", "how old", "years old", "year old", "3", "4", "5", "kindergarten", "preschool", "young", "toddler", "年龄", "多大", "岁", "幼儿班"],
    link: { url: "/families/#faq", label: "For families", labelZh: "家长须知" },
  },
  {
    id: "when",
    q: "When are classes?",
    qZh: "什么时候上课？",
    a: "Sundays from September to June, 9:00 am to 12:30 pm. Language classes run 9:00 – 10:30. Enrichment classes run 10:30 – 11:30 and 11:30 – 12:30. Chinese dance meets on Sunday afternoons and evenings.",
    aZh: "每年 9 月到次年 6 月的星期天上午 9:00–12:30。中文课 9:00–10:30，兴趣课 10:30–11:30 和 11:30–12:30。民族舞在星期天下午和晚上上课。",
    keys: ["time", "schedule", "sunday", "hours", "what time", "时间", "几点", "周日", "星期天", "上课时间"],
    link: { url: "/registration/#schedule", label: "Schedule and tuition", labelZh: "课程时间与学费" },
  },
  {
    id: "where",
    q: "Where is the school? Where do we go in?",
    qZh: "学校在哪里？从哪个门进？",
    a: `${site.location.building}, ${site.location.street}, ${site.location.city}. ${site.location.directions} <a href="${site.location.mapUrl}">Open in Google Maps</a>.`,
    aZh: `${site.location.building}，${site.location.street}, ${site.location.city}。请沿操场旁边的车道开进去，经过礼堂入口，从大楼后面的入口进入。<a href="${site.location.mapUrl}">在谷歌地图中打开</a>。`,
    keys: ["address", "location", "directions", "parking", "park", "entrance", "door", "map", "地址", "地点", "在哪", "停车", "入口", "怎么走"],
    link: { url: "/contact/", label: "Contact", labelZh: "联系我们" },
  },
  {
    id: "register",
    q: "How do I register?",
    qZh: "怎么注册报名？",
    a: "Fill in one online form for the whole family. It adds up tuition, fees and discounts for you. Then pay tuition to WCS and the parent duty fee to WCS PTO, and choose a parent duty Sunday.",
    aZh: "全家填写一张网上注册表，系统会自动算出学费、各项费用和折扣。然后把学费付给 WCS，把家长值班费付给 WCS PTO，再选一个家长值班的星期天。",
    keys: ["registration", "sign up", "enroll", "enrol", "join", "apply", "form", "注册", "报名", "登记", "入学"],
    link: { url: "/registration/#register", label: "How to register", labelZh: "注册方法" },
  },
  {
    id: "tuition",
    q: "How much is tuition?",
    qZh: "学费多少钱？",
    a: `Chinese language classes are ${money(langFee)} for the school year, and AP Chinese is ${money(apFee)}. Enrichment classes are ${money(enrichMin)} – ${money(enrichMax)}. There is also a ${money(fees.parentDuty)} parent duty fee per family, and a ${money(fees.registration)} registration fee that is waived if you pay early. Textbooks are extra.`,
    aZh: `中文课全年学费 ${money(langFee)}，AP 中文 ${money(apFee)}。兴趣课 ${money(enrichMin)}–${money(enrichMax)}。另外每个家庭有 ${money(fees.parentDuty)} 家长值班费，以及 ${money(fees.registration)} 注册费（提前付清可免）。课本费另付。`,
    keys: ["cost", "price", "fee", "fees", "how much", "expensive", "学费", "多少钱", "费用", "价格", "收费"],
    link: { url: "/registration/#fees", label: "Fees and discounts", labelZh: "费用与折扣" },
  },
  {
    id: "regfee",
    q: "Can the registration fee be waived?",
    qZh: "注册费可以免吗？",
    a: `Yes. The ${money(fees.registration)} family registration fee is waived if tuition and the parent duty fee are paid in full by ${longDate(fees.earlyDeadline)} (checks postmarked by that date). Otherwise it is non-refundable.`,
    aZh: `可以。在 ${zhDate(fees.earlyDeadline)} 之前付清学费和家长值班费（支票以邮戳为准），可免 ${money(fees.registration)} 注册费。注册费不退。`,
    keys: ["registration fee", "waive", "waived", "early", "deadline", "early bird", "注册费", "免", "提前", "截止"],
    link: { url: "/registration/#fees", label: "Fees and discounts", labelZh: "费用与折扣" },
  },
  {
    id: "pay",
    q: "How do I pay?",
    qZh: "怎么付款？",
    a: `Tuition and the registration fee go to WCS: Zelle <code>${site.paymentsEmail}</code> (preferred), Venmo <code>@westwoodcs</code>, or a check payable to WCS. The parent duty fee is a separate payment to WCS PTO. With every payment, note the student’s name and classes.`,
    aZh: `学费和注册费付给 WCS：Zelle <code>${site.paymentsEmail}</code>（首选）、Venmo <code>@westwoodcs</code>，或支票（抬头写 WCS）。家长值班费单独付给 WCS PTO。付款时请注明学生姓名和课程。`,
    keys: ["payment", "zelle", "venmo", "check", "cheque", "pay", "付款", "缴费", "交费", "支票", "转账"],
    link: { url: "/registration/#pay", label: "How to pay", labelZh: "付款方式" },
  },
  {
    id: "duty",
    q: "What is parent duty?",
    qZh: "什么是家长值班？",
    a: `Every family helps on one Sunday, usually 11:45 am – 12:45 pm: watching the stairs, keeping hallways quiet and tidying classrooms. Choose your Sunday on <a href="${site.social.parentDutySignup}">SignUpGenius</a>. The parent duty fee is ${money(fees.parentDuty)} per family per year, paid to WCS PTO. Families taking only adult classes can ask ${mail(site.paymentsEmail)} to waive it.`,
    aZh: `每个家庭需要在一个星期天值班，一般是 11:45–12:45：守楼梯口、保持走廊安静、整理教室。请在 <a href="${site.social.parentDutySignup}">SignUpGenius</a> 上选日子。家长值班费每个家庭每年 ${money(fees.parentDuty)}，付给 WCS PTO。只上成人课的家庭可发邮件到 ${mail(site.paymentsEmail)} 申请免除。`,
    keys: ["duty", "volunteer shift", "signupgenius", "pto fee", "值班", "家长值班", "值班费"],
    link: { url: "/families/#parent-duty", label: "Parent duty", labelZh: "家长值班" },
  },
  {
    id: "discount",
    q: "Is there a discount for more than one child?",
    qZh: "多个孩子有优惠吗？",
    a: `Yes. ${fees.thirdStudentDiscount}% off the third student’s tuition and ${fees.fourthStudentDiscount}% off the fourth student and beyond, when paid in full. The discount applies to the students with the lowest tuition.`,
    aZh: `有。付清全款时，第三个孩子学费减免 ${fees.thirdStudentDiscount}%，第四个及以上减免 ${fees.fourthStudentDiscount}%。折扣用于学费最低的学生。`,
    keys: ["sibling", "siblings", "family discount", "children", "kids", "brother", "sister", "折扣", "优惠", "兄弟姐妹", "多子女", "减免"],
    link: { url: "/registration/#fees", label: "Fees and discounts", labelZh: "费用与折扣" },
  },
  {
    id: "refund",
    q: "Can I get a refund if we withdraw?",
    qZh: "退课可以退钱吗？",
    a: "Withdraw before the end of week 2 for a full refund, week 3 for 90%, week 4 for 70%. No refund after week 4. The registration fee isn’t refundable. If WCS cancels a class, its tuition is refunded in full.",
    aZh: "第 2 周结束前退课退全款，第 3 周退 90%，第 4 周退 70%，之后不退。注册费不退。如果学校取消某门课，该课学费全额退还。",
    keys: ["refund", "withdraw", "withdrawal", "cancel", "quit", "money back", "退费", "退款", "退课", "退学"],
    link: { url: "/registration/#refunds", label: "Withdrawals and refunds", labelZh: "退课与退费" },
  },
  {
    id: "change",
    q: "How do I add, drop or switch a class?",
    qZh: "怎么加课、退课或换班？",
    a: `Email ${mail(site.registrarEmail)} with the student’s name, the change (add, cancel or switch), the current class and the new class. Classes can’t be switched after week 4 without the principal’s approval.`,
    aZh: `请发邮件至 ${mail(site.registrarEmail)}，写明学生姓名、要做的改动（加课、退课或换班）、现在的班和新的班。第 4 周以后换班需要校长批准。`,
    keys: ["switch", "change class", "drop", "add class", "move", "level", "registrar", "换班", "调班", "加课", "改课", "转班"],
    link: { url: "/registration/#register", label: "Registration", labelZh: "注册" },
  },
  {
    id: "books",
    q: "How do textbooks work?",
    qZh: "课本怎么买？",
    a: "Pay the textbook fee to the teacher in class on the first day. Keep the plastic wrap on until you’re sure your child is staying in the class: opened books can’t be returned.",
    aZh: "第一天上课时把课本费交给老师。确定留在班上之前请不要拆塑封，拆封后不能退换。",
    keys: ["textbook", "book", "books", "materials", "workbook", "课本", "教材", "书", "课本费"],
    link: { url: "/registration/#fees", label: "Fees and discounts", labelZh: "费用与折扣" },
  },
  {
    id: "late",
    q: "Can we join after the school year has started?",
    qZh: "开学以后还能报名吗？",
    a: "Yes. Tuition is prorated if you enroll after the school year starts. Register online as usual.",
    aZh: "可以。开学后报名，学费按剩余时间折算。照常在网上注册即可。",
    keys: ["late", "january", "february", "march", "already started", "join in", "mid year", "midyear", "prorated", "join late", "still register", "插班", "中途", "开学后", "按比例"],
    link: { url: "/registration/#fees", label: "Fees and discounts", labelZh: "费用与折扣" },
  },
  {
    id: "dates",
    q: "When does the school year start and end?",
    qZh: "什么时候开学和放假？",
    a: `The ${calendar.year} school year starts ${longDate(calendar.firstDay)} and the last day is ${longDate(calendar.lastDay)}.${makeup ? ` ${longDate(makeup.date)} is a snow make-up day, if needed.` : ""}`,
    aZh: `${calendar.year} 学年 ${zhDate(calendar.firstDay)} 开学，${zhDate(calendar.lastDay)} 最后一次上课。${makeup ? `${zhDate(makeup.date)} 为雪天补课日（如有需要）。` : ""}`,
    keys: ["first day", "last day", "start", "begin", "end", "school year", "calendar", "开学", "放假", "第一天", "最后一天", "学年", "校历"],
    link: { url: "/calendar/", label: "Calendar", labelZh: "校历" },
  },
  {
    id: "closed",
    q: "Which Sundays is there no school?",
    qZh: "哪些星期天停课？",
    a: `No school on ${closed.map((d) => `${longDate(d.date).replace(/, \d{4}$/, "")}${d.label.replace(/^No school/, "")}`).join("; ")}. We close when Westwood High School is closed; closures (including snow) are announced by email and in Notices.`,
    aZh: `停课日：${closed.map((d) => zhDate(d.date)).join("、")}。Westwood 高中关闭时我们也停课；停课（包括下雪）会通过邮件和网站通知公布。`,
    keys: ["no school", "is there school", "snow day", "closed", "holiday", "thanksgiving", "christmas", "easter", "vacation", "break", "snow", "cancelled", "weather", "停课", "放假", "假期", "下雪", "雪天", "休息"],
    link: { url: "/calendar/", label: "Calendar", labelZh: "校历" },
  },
  {
    id: "events",
    q: "What events does the school hold?",
    qZh: "学校有什么活动？",
    a: `This year: ${events.map((d) => `${d.label} (${longDate(d.date).replace(/, \d{4}$/, "")})`).join(", ")}.`,
    aZh: `本学年活动：${events.map((d) => `${d.labelZh}（${zhDate(d.date)}）`).join("、")}。`,
    keys: ["event", "events", "performance", "new year", "parade", "contest", "bbq", "celebration", "活动", "演出", "春节", "汇演", "比赛", "烧烤"],
    link: { url: "/calendar/", label: "Calendar", labelZh: "校历" },
  },
  {
    id: "which-chinese",
    q: "Which Chinese class is right for my child?",
    qZh: "孩子该上哪个中文班？",
    a: "Children who hear Mandarin at home take the Ma Liping (MLP) classes, from Kindergarten to Level 9. Children from families that don’t speak Mandarin take the Bilingual classes (Beginner, Intermediate, Advanced). High school students can take AP Chinese. Not sure? Email us and we’ll help you choose.",
    aZh: "家里说普通话的孩子上马立平中文（幼儿班到九年级）。家里不说普通话的孩子上双语班（初级、中级、高级）。高中生可以上 AP 中文。不确定的话请发邮件，我们帮您选。",
    keys: ["level", "placement", "which class", "mandarin", "beginner", "bilingual", "heritage", "mlp", "ma liping", "non-chinese", "ap", "班级", "哪个班", "分班", "马立平", "双语", "程度", "初级"],
    link: { url: "/classes/", label: "Classes", labelZh: "课程" },
  },
  {
    id: "enrichment",
    q: "What enrichment classes are there?",
    qZh: "有哪些兴趣课？",
    a: `${enrichNames}. They meet 10:30 – 11:30 or 11:30 – 12:30, after language classes.`,
    aZh: `${enrichNamesZh}。兴趣课在中文课之后，10:30–11:30 或 11:30–12:30 上课。`,
    keys: ["activities", "activity", "math", "chess", "art", "drawing", "sports", "after class", "amc", "兴趣班", "兴趣课", "数学", "象棋", "画画", "武术"],
    link: { url: "/classes/enrichment/", label: "Enrichment classes", labelZh: "兴趣课" },
  },
  {
    id: "adults",
    q: "Are there classes for adults?",
    qZh: "有成人课吗？",
    a: `Yes: ${adultNames}. Parents can take a class while their children are in school.`,
    aZh: `有：${adultNamesZh}。家长可以在孩子上课时一起上课。`,
    keys: ["adult", "adults", "parents", "classes for parents", "for parents", "for adults", "grown up", "yoga", "zumba", "成人", "家长", "大人", "瑜伽"],
    link: { url: "/classes/adults/", label: "Adult classes", labelZh: "成人课" },
  },
  {
    id: "dance",
    q: "Is there a Chinese dance class?",
    qZh: "有民族舞课吗？",
    a: `Yes. Chinese dance meets on Sunday afternoons and evenings, from Pre-K to Advanced. Tuition is ${money(Math.min(...danceFees))} – ${money(Math.max(...danceFees))} and is paid directly to the dance teacher.`,
    aZh: `有。民族舞在星期天下午和晚上上课，从学前班到高级班。学费 ${money(Math.min(...danceFees))}–${money(Math.max(...danceFees))}，直接付给舞蹈老师。`,
    keys: ["dance", "dancing", "ballet", "舞蹈", "跳舞", "民族舞"],
    link: { url: "/classes/enrichment/#chinese-dance", label: "Chinese dance", labelZh: "民族舞" },
  },
  {
    id: "classroom",
    q: "Which classroom is my child in?",
    qZh: "孩子在哪个教室？",
    a: `See the <a href="${site.classroomAssignments}">classroom assignments (PDF)</a>. The front desk just inside the back entrance also has a map, and each door shows the class name.`,
    aZh: `请看<a href="${site.classroomAssignments}">分班表（PDF）</a>。后门入口进去就是前台，有教室地图，每间教室门上都有班级名称。`,
    keys: ["room", "classroom", "assignment", "first sunday", "where is class", "教室", "分班表", "哪个教室", "第一次上课"],
    link: { url: "/families/#first-day", label: "Your first Sunday", labelZh: "第一次上课" },
  },
  {
    id: "pickup",
    q: "What should my child know about pickup and the building?",
    qZh: "接送和学校规定有哪些？",
    a: "Children should wait inside the building until a parent picks them up and never go outside alone. Please don’t go to the second floor or the library, and keep the lobby quiet.",
    aZh: "放学后孩子要在楼内等家长来接，不要独自出去。请不要上二楼或进图书馆，在大厅保持安静。",
    keys: ["pickup", "pick up", "drop off", "rules", "safety", "dismissal", "接送", "接孩子", "规定", "安全", "放学"],
    link: { url: "/families/#rules", label: "Building rules", labelZh: "学校规定" },
  },
  {
    id: "contact",
    q: "How do I contact the school?",
    qZh: "怎么联系学校？",
    a: `Email ${mail(site.email)} or call <a href="tel:${site.phoneHref}">${site.phone}</a>. For registration changes, email ${mail(site.registrarEmail)}. For payments, ${mail(site.paymentsEmail)}.`,
    aZh: `请发邮件至 ${mail(site.email)} 或打电话 <a href="tel:${site.phoneHref}">${site.phone}</a>。注册更改请发邮件至 ${mail(site.registrarEmail)}，付款问题请发至 ${mail(site.paymentsEmail)}。`,
    keys: ["contact", "email", "phone", "call", "principal", "help", "question", "联系", "邮件", "电话", "校长", "邮箱"],
    link: { url: "/contact/", label: "Contact", labelZh: "联系我们" },
  },
  {
    id: "wechat",
    q: "Is there a WeChat group?",
    qZh: "有微信群吗？",
    a: "Yes. Scan the QR code at the bottom of any page to add our WeChat admin, who will invite you to the groups.",
    aZh: "有。扫描网页底部的二维码添加管理员，管理员会邀请您入群。",
    keys: ["wechat", "weixin", "group chat", "qr", "微信", "微信群", "二维码", "群"],
    link: { url: "/media/", label: "Videos, photos and press", labelZh: "媒体" },
  },
  {
    id: "spam",
    q: "School emails are going to spam.",
    qZh: "学校的邮件进了垃圾邮件箱。",
    a: "Open your spam or junk folder, mark the WCS email “Not spam”, then add the sender to your contacts so future emails reach your inbox.",
    aZh: "请打开垃圾邮件文件夹，把 WCS 的邮件标记为“不是垃圾邮件”，再把发件人加入联系人，以后的邮件就会进收件箱。",
    keys: ["spam", "junk", "not getting emails", "inbox", "newsletter", "垃圾邮件", "收不到邮件", "邮件"],
    link: { url: "/families/#faq", label: "For families", labelZh: "家长须知" },
  },
  {
    id: "unsubscribe",
    q: "How do I stop getting WCS emails?",
    qZh: "怎么取消订阅学校邮件？",
    a: "Click the “unsubscribe” link at the bottom of any WCS email.",
    aZh: "点击任意一封 WCS 邮件底部的“unsubscribe”（取消订阅）链接。",
    keys: ["unsubscribe", "stop emails", "mailing list", "取消订阅", "退订", "不要邮件"],
    link: { url: "/families/#faq", label: "For families", labelZh: "家长须知" },
  },
  {
    id: "volunteer",
    q: "How can I volunteer or teach?",
    qZh: "怎么当志愿者或老师？",
    a: "We’d love your help teaching, assisting in a classroom, running events or staffing the front desk. Fill in the volunteer sign-up form and we’ll be in touch.",
    aZh: "欢迎家长担任老师、助教，或帮忙组织活动、在前台服务。请在线填写志愿者报名表，我们会和您联系。",
    keys: ["volunteer", "teach", "teacher", "job", "help out", "assistant", "志愿者", "当老师", "教课", "助教", "帮忙"],
    link: { url: "/volunteer/", label: "Volunteer or teach", labelZh: "志愿者与教师报名" },
  },
  {
    id: "donate",
    q: "How can I donate?",
    qZh: "怎么捐款？",
    a: `Donate online through <a href="${site.social.donateOnline}">Zeffy</a>, by Zelle, or by check to Westwood Chinese Society, Inc., a 501(c)(3) nonprofit, so gifts may be tax-deductible.`,
    aZh: `可以通过 <a href="${site.social.donateOnline}">Zeffy</a> 在线捐款，也可以用 Zelle 或支票捐给 Westwood Chinese Society, Inc.。这是 501(c)(3) 非营利组织，捐款可能可以抵税。`,
    keys: ["donate", "donation", "give", "gift", "tax", "sponsor", "捐款", "捐赠", "赞助", "抵税"],
    link: { url: "/support/", label: "Support the school", labelZh: "捐款与支持" },
  },
  {
    id: "calendar-sub",
    q: "Can I add the school calendar to my phone?",
    qZh: "可以把校历加到手机日历吗？",
    a: "Yes. On the Calendar page, choose Google Calendar, iPhone/Mac or Download. Subscribe once and no-school days and events appear and update on their own.",
    aZh: "可以。在校历页面选择 Google Calendar、iPhone/Mac 或下载。订阅一次，停课日和活动会自动出现并更新。",
    keys: ["subscribe calendar", "google calendar", "iphone", "ical", "ics", "outlook", "日历", "订阅", "手机日历"],
    link: { url: "/calendar/#sub-h", label: "Add to your calendar", labelZh: "添加到日历" },
  },
];
