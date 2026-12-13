// School calendar as an .ics file, so families can subscribe in Google,
// Apple or Outlook calendars. Built from src/_data/calendar.json; edit the
// dates there (or in the staff editor under "School calendar").
export const data = {
  permalink: "/calendar/wcs.ics",
  eleventyExcludeFromCollections: true,
};

const esc = (s = "") => String(s).replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

// Lines longer than 75 bytes must be folded (RFC 5545 §3.1).
function fold(line) {
  const out = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > (out.length ? 74 : 75)) { out.push(cur); cur = ""; }
    cur += ch;
  }
  out.push(cur);
  return out.join("\r\n ");
}

const ymd = (d) => d.replace(/-/g, "");
const nextDay = (d) => {
  const t = new Date(`${d}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10).replace(/-/g, "");
};

export function render({ calendar, site }) {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const host = site.url.replace(/^https?:\/\//, "").replace(/^www\./, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Westwood Chinese School//School calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(site.short)} ${esc(site.nameZh)} ${esc(calendar.year)}`,
    "X-WR-TIMEZONE:America/New_York",
    "REFRESH-INTERVAL;VALUE=DURATION:P1D",
    "X-PUBLISHED-TTL:P1D",
  ];
  for (const d of calendar.dates) {
    const label = d.labelZh ? `${d.label} · ${d.labelZh}` : d.label;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ymd(d.date)}-${d.type}@${host}`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${ymd(d.date)}`,
      `DTEND;VALUE=DATE:${nextDay(d.date)}`,
      `SUMMARY:${esc(`WCS: ${label}`)}`,
      `LOCATION:${esc(`${site.location.building}, ${site.location.street}, ${site.location.city}`)}`,
      `URL:${site.url}/calendar/`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
