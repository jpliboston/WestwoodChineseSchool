# Review of the old westwoodcs.org (December 2026)

Problems found on the current WordPress site and how the new site handles each one.

## Broken links and pages

| Problem | New site |
| --- | --- |
| **Every news post returns "400 Bad Request."** Posts whose address contains Chinese characters (e.g. `/紧急通知/`) are rejected by the server, so all recent notices linked from the home page and sidebar fail to open. | Posts use plain addresses such as `/news/no-school-september-20-2026/`. The 12 posts from 2026 were carried over. |
| The registration form links to `/wp/class-registration/tuition`, `/wp/classes/...` and `/wp/new-classes`. All return 404. | New pages exist, and every old `/wp/...` address redirects to them (redirect pages, plus `.htaccess` on Apache). The new registration form at `/register/` replaces the PHP form once the Google Sheet back end is set up. |
| The FAQ "Payment" link goes to `/wp/class-registration/tuition#payment` (404). The "New Courses" page has several `/wp/...` links (404). | Fixed; old addresses redirect. |
| Adult Ping Pong details PDF (`/wp/wp-content/uploads/2017/02/...table-tennis-2017.pdf`) returns 404. | Link removed. |
| FAQ: the contact link is `href="contact@westwoodcs.org"` (no `mailto:`), so it opens a broken page. | All emails are proper `mailto:` links. |
| PTO page: email links are `href="aiqin.li@gmail.com"` and `href="http://Aiqin.li@gmail.com"`; the text runs together ("aiqin.li@gmail.comwith"). | Fixed. |
| Youth Newspaper: several issue labels link to the wrong PDF (e.g. "2018 第一期" opens the 2026 issue). | Each item links to its own file. |
| The 2016 and 2014/2013 Needham video entries are bare `youtu.be` text, not players or links. | Every video is a link with a thumbnail. |

## Out-of-date or contradictory information

| Problem | New site |
| --- | --- |
| Calendar page says "download the 2026–2027 calendar" but shows the **2025–2026** calendar. | The full 2026–27 calendar is on the Calendar page as text, grouped by month. |
| Language page lists Pre-K and "Bilingual Level 1–8", but the registration form offers Kindergarten and Bilingual Beginner/Intermediate/Advanced (Pre-K is commented out). | Class pages are generated from the same data as the schedule. |
| Minimum age: the FAQ says 4 by October 1 for kindergarten classes; the language page says 5 for MLP K. | Uses the FAQ rule (4 by October 1). **Please confirm.** |
| The class descriptions page calls it "Web App Development"; the form calls it "Python & Web Programming". | Uses "Web App Development" with a note. **Please confirm the name.** |
| Contact page says extracurricular is 10:30–12:30, but adult classes start at 9:15 and dance meets in the afternoon. | The schedule lists every time slot. |
| The registration form shows notes for classes that are no longer offered (Chinese drum and the eBay drum link, KTBYTE, "Dedham Hilton this year"). | Not carried over. |
| Tai Chi description refers to "2022下半年"; AMC 8 suggests the 2022 test; Ping Pong links a 2023 PDF. | Current descriptions only. |
| Classes described on the site but not on this year's form: Calligraphy, Hulusi, ACSL Elementary/Junior, English Writing, Tai Chi. | Left out of this year's listings. Their text is kept in git history. |
| Classes on the form with no description: Chess, Singapore Math, Chinese Study Corner. | Listed with time and fee; **descriptions needed.** |
| PTO "Treasurer" heading has no name. | Omitted. |
| Three different general contact emails (`westwoodcs.help@gmail.com`, `contact@westwoodcs.org`, `registrar@westwoodcs.org`). | `westwoodcs.help@gmail.com` for general questions, `registrar@` for registration changes. **Please confirm.** |
| Chinese name written as both 威斯伍 and 西木. | 威斯伍 throughout. |

## Technical and usability problems

- **Home page has an empty `<title>`**, so browser tabs and Google results show no name.
- The Videos page embeds about 45 YouTube players at once, which makes it very slow, especially on phones. The new page loads thumbnails only.
- The WordPress "Meta" widget (Log in, Entries feed, Comments feed, WordPress.org) is shown to every visitor.
- Mixed `http://` and `https://` links to the school's own pages.
- The welcome page and the About page repeat the same principal's letter.
- 68 gallery photos on the Welcome page are loaded as a single slider.
- Typos: "Weigh Loss", "Chinese Calligraph", "28rd place", "minium age", "Acivitity Class", "tutition", "Rubic Cube".
- Bulleted lists use emoji check marks (✅ ✔), and post titles contain emoji.

## Still needed from the school

1. ~~2026–2027 calendar~~ (added).
2. ~~Descriptions for Chess, Singapore Math, Chinese Study Corner~~ (drafted; teacher names can be added).
3. Confirmation of the **kindergarten minimum age**, the **web programming class name**, and which **contact email** to publish.
4. Where **Chinese dance** meets this year.
5. Any **newer photos** (ideally 1600px or wider) you have permission to use. The site uses photos from the existing gallery, which are only 750px wide.
6. Older notices (before 2026) are not migrated. Say if you want any of them.
7. **Set up the registration sheet** ([apps-script/README.md](../apps-script/README.md)) using the school's Google account, and test it with a made-up family.
8. **Turn on GitHub Pages** (Settings → Pages → Source: GitHub Actions), then point the domain at it (see the README).
