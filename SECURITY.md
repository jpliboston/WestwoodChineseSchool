# Security

Westwood Chinese School is a volunteer-run weekend school. This page explains how to tell us
about a security problem with the website and how families' registration details are handled.

## Reporting a problem

Please report a security problem privately by email to **westwoodcs.help@gmail.com**, with
"Security" in the subject line. Don't open a public GitHub issue for it.

It helps to include what you found, the page or address involved, and the steps to see it.
Please don't look at, copy or change other families' information while checking a problem, and
don't send test registrations in bulk.

The school is run by volunteers, so we can't promise a response time, but we read every report
and will reply as soon as we can. _(To confirm: a response time the school is comfortable
committing to, if any.)_

## What this covers

- The website in this repository (the pages at www.westwoodcs.org and the GitHub Pages
  preview).
- The online registration form and newsletter sign-up, and the Google Apps Script that
  receives them (`apps-script/`).
- The staff web editor setup (Pages CMS, `.pages.yml`).

Outside sites the website links to (Google Forms, SignUpGenius, Zeffy, Facebook, Instagram,
WeChat, YouTube, Zelle, Venmo) are run by those companies. Please report problems with them to
the company directly.

## How family information is handled

- **Where it is kept.** Registration and newsletter details go only to a Google Sheet owned by
  the school's Google account. The website itself stores nothing: it is a set of plain pages
  with no database and no login.
- **Who can see it.** Only the school's Google account and anyone that account shares the
  sheet with. Anyone can *send* a form to the registration script, but nobody can read the
  sheet through it. _(To confirm: which staff the sheet is shared with, for example the
  principal, registrar and treasurer.)_
- **Checked again on the school's side.** The script checks every answer again and works out
  every fee itself from the published class list, so a total can't be changed in someone's
  browser.
- **Spreadsheet safety.** Typed answers that start with `=`, `+`, `-` or `@` are saved as plain
  text, so they can't run as spreadsheet formulas. Answers are also cut to a sensible length.
- **Spam.** The form has a hidden field that people never see but automated spam usually fills
  in. Submissions that fill it in are dropped.
- **Email.** Families get one confirmation email, and the school gets a copy. Newsletter
  addresses are used only for school notices, and anyone can unsubscribe by replying.
- **Payments.** The website never handles money or card details. Families pay by Zelle, Venmo
  or check, outside the website.
- **Photos.** The form has a "please do not photograph my child" option, which is saved with
  the registration.

_(To confirm: how long registration rows are kept, and whether past years are deleted or
archived.)_

## For whoever looks after the site

- Give staff the **Write** role on GitHub only while they help with the site, and remove it
  when they stop.
- Keep the Google account that owns the registration sheet protected with two-step
  verification, and share the sheet only with the people who need it.
- The registration script's web app runs as the school account. After changing `Code.gs`,
  deploy a new version as described in `apps-script/README.md`.
