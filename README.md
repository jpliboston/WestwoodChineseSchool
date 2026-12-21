# Westwood Chinese School website

The website for [Westwood Chinese School](https://www.westwoodcs.org) (威斯伍中文学校).

It is a static site built with [Eleventy](https://www.11ty.dev/) and published by GitHub
Pages. There is no WordPress and no database, so there is nothing to patch, nothing to hack and
no hosting bill. The site has three parts:

| Part | Where it lives |
| --- | --- |
| The pages | This repository, published by GitHub Pages |
| Online registration and newsletter sign-ups | A Google Sheet the school owns, with a small Apps Script ([setup](apps-script/README.md)) |
| Editing for staff | [Pages CMS](https://pagescms.org), a free web editor that saves to this repository |

## Editing the site in a web browser

Staff can post notices and change dates, classes and fees without touching code.

**Setting up a staff member (once per person):**

1. They make a free account at [github.com](https://github.com/signup).
2. An owner of this repository invites them: **Settings → Collaborators → Add people**, with
   the **Write** role. They accept the email invitation.

**Editing:**

1. Go to [app.pagescms.org](https://app.pagescms.org) and sign in with GitHub.
2. Choose this repository and the **main** branch.
3. Use the menu on the left:
   - **Notices**: add or edit a notice. Write the English title in plain words; the page
     address is made from it. Tick **Draft** to save without publishing.
     Tick **Email this notice to newsletter subscribers** to send it by email too (see
     [Emailing notices to subscribers](#emailing-notices-to-subscribers)).
   - **School calendar**: first and last day, no-school Sundays and events. The home page
     shows the next four dates automatically.
   - **Classes and fees**: class names, times, tuition, descriptions, the fee deadline and
     discounts. The class pages, the schedule, the registration form and the confirmation
     emails all use these numbers.
   - **School leaders and PTO**, **Videos and press**, **School details and links**.
   - **Media**: upload pictures and PDFs, then insert them into a notice.
4. Click **Save**. The live site updates in two or three minutes.

Each save is recorded, so any mistake can be undone (**Code → History** on GitHub).

Things to be careful with:

- A class's **ID** is stored with every registration. Don't change it after families have
  registered; add a new class instead.
- When a new school year starts, update **Classes and fees** (school year, fee deadline), the
  **School calendar** and **School details** (school year) together.
- The **School calendar** dates also feed `/calendar/wcs.ics`, which families can subscribe
  to from the Calendar page. Their phone calendars pick up changes within a day.

## Online registration

`/register/` is a one-page form for the whole family. As families choose classes it shows the
total, including the family discount, the parent duty fee and whether the registration fee is
still waived, and it warns about two classes at the same time. On submit, the Google Apps
Script works out the fees again, saves the family to the sheet, gives it an ID such as
`WCS-2627-0001` and emails the family a confirmation with payment instructions.

**Registration is live.** Since December 2026 the form saves to the school's Google Sheet
(**WCS Registrations 2026–2027**, in the school's Google account). Setup and redeploy steps
are in [apps-script/README.md](apps-script/README.md). If the **Registration system address**
under **School details and links** is ever emptied, the Register buttons go back to the old
PHP form and `/register/` becomes a fee calculator only.

If the confirmation email can't be sent (Google allows about 100 script emails a day on a free
account), the registration is still saved. The family is told so on screen, and the row's
**Status** in the sheet says **New (email not sent)**, so staff can email them by hand.

## Emailing notices to subscribers

The newsletter is the school's notices, sent by email. Families sign up with the box on the
home page and the Notices page; their addresses go to the **Newsletter** tab of the
registration sheet.

**To send a notice:** write it in the editor as usual, tick **Email this notice to newsletter
subscribers**, make sure **Draft** is not ticked, and save. Within about half an hour every
subscriber gets it, with the English and Chinese title as the subject. The school address
(help@westwoodcs.org) gets one copy first, as a record that it went out. Replies come to the
school address.

- Each notice is emailed **once**. Editing it afterwards changes the website only.
- Only notices dated in the **last two weeks** are sent, so ticking the box on an old notice
  does nothing. A notice dated in the future is sent on that date.
- To see how it will look first, save it with **Draft** ticked, check the page on the site,
  then untick **Draft**, tick the email box and save again.
- Every email has an **Unsubscribe 退订** link. It opens `/unsubscribe/`, which asks the
  person to confirm, then marks the date in the sheet's **Unsubscribed** column. Signing up
  again clears it. To remove someone by hand, type the date in that column.
- Progress for each notice is in the **Newsletter sends** tab.

**How many:** Google lets a script send about 100 emails a day on a free Gmail account, or
1,500 on Google Workspace; 20 a day are kept back for registration confirmations. With more
subscribers than that, the rest get the notice the next day, automatically. For a list of
several hundred families, consider moving the sheet to a Google Workspace account (free for
eligible nonprofits through Google for Nonprofits).

## Volunteer and teacher sign-up

**Volunteer or teach** (`/volunteer/`, linked from the footer, **For families** and **Support**)
lets parents, students and friends offer to teach, substitute, assist a teacher, or help with
events, setup and cleanup, the front desk, photos or fundraising, and say when they're free.
Each sign-up is saved to the **Volunteers** tab of the same sheet (the tab appears with the
first sign-up). The school gets an email it can reply to directly, and the volunteer gets a
thank-you copy of what they sent. Change the **Status** column as you follow up. The page's
wording is in `src/volunteer.njk`; the list of choices is also in `apps-script/Code.gs`
(`VOLUNTEER_INTERESTS`), so a new choice needs both files changed and the script redeployed.

## Questions helper (问答)

Every page has a red **Questions 问答** button in the bottom corner. Parents type a question in
English or Chinese and see matching answers from `src/_data/faq.js`, with a link to the page
that has the details. It runs entirely in the visitor's browser: it is free, needs no account,
and nothing typed is sent or saved anywhere. It isn't AI, so it only knows the questions in that
file; anything else gets the school email and phone number.

To add or change a question, edit `src/_data/faq.js` (each entry has the question, the answer,
the Chinese for both, and extra words people might type). Fees and dates there come from
`classes.json` and `calendar.json`, so they update by themselves. `npm test` checks that common
questions still find the right answer (`tests/faq.test.js`).

## Chinese on the site

Every page title and menu item is in English and Chinese. The home page, **Registration and
fees** and **For families** also have a short Chinese summary, and the registration form shows
Chinese next to every label. Fees, dates and email addresses in the summaries come from the
same data as the English, so they update on their own. Changing the wording itself is a code
change (`src/index.njk`, `src/registration.njk`, `src/families.njk`, `src/register.njk`).

This Chinese was translated by Claude and still needs a check by a native speaker. The list of
places is in [docs/chinese-to-review.md](docs/chinese-to-review.md).

## Social media

The Instagram and Facebook icons in the footer and on **Videos, photos and press** use the
links under **School details and links → Outside links**. The same two places show a WeChat
QR code: families scan it to add the school's WeChat admin, who invites them to the school
groups. To change the code, replace `src/assets/img/wechat-admin-qr.png` (only the QR code, no
profile photo or name).

## Security

How to report a security problem, and how families' registration details are kept, is in
[SECURITY.md](SECURITY.md).

## If a publish fails

Each save starts a publish, which takes two or three minutes (**Actions** tab on GitHub). If
several saves land at once, the newer ones wait their turn. If one still fails, open it under
**Actions** and click **Re-run failed jobs**. Nothing on the live site changes until a publish
succeeds, so a failed one does no harm.

## Putting the site on westwoodcs.org

The site is first published at `https://jpliboston.github.io/WestwoodChineseSchool/`.
To serve it at www.westwoodcs.org instead:

1. **Turn on Pages (once).** On GitHub: **Settings → Pages → Build and deployment → Source:
   GitHub Actions**. (GitHub Pages needs a public repository or a paid GitHub plan.)
2. **Check the preview** at the github.io address.
3. **Set the domain on GitHub.** **Settings → Pages → Custom domain**: enter
   `www.westwoodcs.org` and save.
4. **Change DNS** where the domain is registered:
   - `www`: a **CNAME** record pointing to `jpliboston.github.io`
   - `westwoodcs.org` (the bare domain, `@`): four **A** records:
     `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`

   Leave the domain's **MX** (email) records alone.
5. Wait for DNS (minutes to a day), then tick **Enforce HTTPS** in Settings → Pages.
6. Run the publish workflow again (**Actions → Build and publish → Run workflow**) so the site
   is built for the new address.
7. In the Apps Script (**Project settings → Script properties**), change `SITE_URL` to
   `https://www.westwoodcs.org`. The script reads class prices from the live site and
   puts this address in the confirmation emails, so it should always be the site's current
   address.

After the switch the old WordPress server no longer serves anything, so:

- The old PHP registration form stops working: set up the new registration first.
- The PDFs the site links to are already copied into `src/assets/files/`.
- Old page addresses (`/about-wcs/`, `/wp/classes/...` and others) redirect to the new pages.
  The list is `src/_data/redirects.json`.
- The archive of notices from before 2026 (`/school/newsletters/` on the old site) is not
  copied. Save any you want to keep before cancelling the old hosting.

The site also still works on an ordinary Apache web server: upload the contents of `_site/`,
including the generated `.htaccess` file.

## Working on the code

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
```

```bash
npm start
```

Then open http://localhost:8080. The page reloads as you edit.

```bash
npm run check
```

That builds the site into `_site/`, checks every internal link and runs the tests (fee
calculations and the Apps Script, run against a pretend Google environment). The publish
workflow runs the same check and won't publish if it fails.

| What | Where |
| --- | --- |
| Site data (what Pages CMS edits) | `src/_data/*.json` |
| Notices | `src/news/*.md` (the address comes from the file name) |
| Pages | `src/*.njk`, `src/classes/*.njk` |
| Layouts and shared pieces | `src/_includes/` |
| Styles | `src/assets/css/site.css` |
| Registration form | `src/register.njk`, `src/assets/js/register.js` |
| Fee calculator (site and Apps Script share it) | `src/assets/js/fees.js` = `apps-script/Fees.gs` |
| Registration back end | `apps-script/` |
| Web editor settings | `.pages.yml` |
| Publishing | `.github/workflows/pages.yml` (also rebuilds weekly so “upcoming dates” stay current) |

If you add a key to one of the JSON data files, add it to `.pages.yml` too, so saving in the
editor keeps it.

## Design notes

- Colours come from the school seal: ink black on warm paper, with seal red (`#b3171c`) as the
  only accent.
- Fonts: Source Serif 4 for headings and IBM Plex Sans for text, both hosted with the site.
  Chinese uses the visitor's system fonts.
- Reading the site needs no JavaScript. Scripts are used only for the mobile menu, the
  registration form, the newsletter sign-up and the animations.
- Animations (the home page seal "stamping" in, sections fading up while scrolling, small hover
  effects) live in `src/assets/css/motion.css` and `src/assets/js/motion.js`. Visitors whose
  phone or computer is set to reduce motion don't see them, and the registration form never
  animates.
- On phones, the home page shows the dates and the Register button right after the headline.
- `sitemap.xml`, `robots.txt` and the school's details for Google (on the home page) all use the
  **Website address** in School details, so they work fully once the site is on westwoodcs.org.
