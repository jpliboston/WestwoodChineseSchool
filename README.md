# Westwood Chinese School website

The new website for [Westwood Chinese School](https://www.westwoodcs.org) (威斯伍中文学校).
It is a static site: plain HTML and CSS built with [Eleventy](https://www.11ty.dev/). There is
no database and no WordPress, so there is nothing to patch or log in to, and it can be hosted
almost anywhere.

The existing registration system (`/cgi-bin/Registration/Registration.php`) is **not** part of
this site. The new site links to it, so it must stay on the server.

## Editing content

Most updates are a change to one file. You can edit files directly on GitHub (open the file,
click the pencil icon, then "Commit changes").

| To change… | Edit |
| --- | --- |
| Class names, times, fees, descriptions, teachers | `src/_data/classes.js` |
| First/last day, no-school Sundays, events | `src/_data/calendar.json` |
| Email, phone, address, registration link, school year | `src/_data/site.json` |
| Management team and PTO officers | `src/_data/people.json` |
| Videos, student newspaper, press articles | `src/_data/media.json` |
| Menu items | `src/_data/nav.json` |
| Page text | `src/*.njk` and `src/classes/*.njk` |
| Look and feel | `src/assets/css/site.css` |

Class information lives only in `classes.js`. The class pages and the full schedule on the
Registration page are all built from it, so they always agree.

### Posting a notice

Add a file to `src/news/` named `YYYY-MM-DD-short-name.md`:

```markdown
---
title: "No school on Sunday, January 24"
titleZh: "1月24日停课"
permalink: "/news/no-school-january-24-2027/"
date: 2027-01-20
---

Write the notice here, in Chinese and English. A blank line starts a new paragraph.
**Bold text**, [a link](https://example.com) and images work:

![Description of the picture](/assets/img/news/my-flyer.jpg)
```

Keep the `permalink` in plain English letters, numbers and dashes. (On the old site, posts with
Chinese characters in their address returned "400 Bad Request".) Put pictures in
`src/assets/img/news/`.

### Adding a no-school day

Add a line to `dates` in `src/_data/calendar.json`:

```json
{ "date": "2027-01-24", "type": "closed", "label": "No school", "labelZh": "停课" }
```

Use `"type": "closed"` for closures, `"class"` for regular school days worth noting, and
`"event"` for events. The home page shows the next four dates automatically.

To show the printable calendar, put the image in `src/assets/img/` and set
`"fullCalendarImage": "/assets/img/your-file.jpg"`.

## Working on the site locally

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

That builds the site into `_site/` and checks every internal link.

## Publishing

### Preview on GitHub Pages

`.github/workflows/pages.yml` builds the site and publishes it to GitHub Pages on every push to
`main`. To turn it on once: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
(GitHub Pages needs a public repository or a paid GitHub plan.)

### Going live on westwoodcs.org

1. Run `npm run build`.
2. Back up the current site on the server.
3. Upload the **contents** of `_site/` (including the hidden `.htaccess` file) to the web root.
4. **Do not delete** `cgi-bin/` (the registration form), `wp-content/uploads/` or `Media/`: the
   new site links to PDFs stored there.
5. Remove the WordPress files (`wp-admin/`, `wp-includes/`, `wp-*.php`, `index.php`,
   `xmlrpc.php`) so the old pages stop loading. `.htaccess` redirects the old page addresses to
   the new ones.

The registration form's own links still point to the old `/wp/...` pages, which return 404
today. The redirects in `.htaccess` fix those too, but the form's HTML should eventually be
updated to link to `/registration/` and `/classes/`.

## Design notes

- Colours come from the school seal: ink black on warm paper, with seal red (`#b3171c`) as the
  only accent.
- Fonts: Source Serif 4 for headings and IBM Plex Sans for text, both hosted with the site.
  Chinese uses the visitor's system fonts.
- No JavaScript is needed to read the site. The only script opens the mobile menu.
