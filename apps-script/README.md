# Registration, newsletter and volunteer back end

The registration form at `/register/`, the newsletter sign-up boxes and the
volunteer sign-up at `/volunteer/` send
their answers to a small Google Apps Script attached to a Google Sheet that
the school owns. The script:

- checks every answer again and works out every fee itself, from the live
  site's `/assets/registration-data.json` (so the totals always match the
  Classes and fees data on the website, and nobody can change a price in
  their browser);
- adds the family to the **Registrations** sheet and each student to the
  **Students** sheet, with a registration ID such as `WCS-2627-0001`;
- emails the family a confirmation with their total and payment steps, and
  sends a copy to the school;
- adds newsletter sign-ups to the **Newsletter** sheet (each email once), and
  every 15 minutes emails subscribers any notice that staff ticked **Email this
  notice to newsletter subscribers** in the site editor (progress in the
  **Newsletter sends** tab; every email has an unsubscribe link);
- adds volunteer and teacher sign-ups to the **Volunteers** sheet, emails the
  school (reply goes straight to the volunteer) and sends the volunteer a
  thank-you copy.

Nothing is stored anywhere else. The school's Google account owns all the data.

It costs nothing. Free Google accounts can send about 100 emails a day from
a script; a Google Workspace account can send 1,500.

## One-time setup (about 15 minutes)

Use the school's Google account (for example westwoodcs.help@gmail.com), not
a personal one, so the sheet and the emails stay with the school.

1. **Make the sheet.** Go to [sheets.new](https://sheets.new) and name it
   “WCS Registrations 2026–2027”.
2. **Open the script editor.** In the sheet, choose
   **Extensions → Apps Script**.
3. **Add the code.**
   - Replace everything in `Code.gs` with the contents of
     [`Code.gs`](Code.gs) from this folder.
   - Click **+** next to Files → **Script**, name it `Fees`, and paste in
     [`Fees.gs`](Fees.gs).
   - Click the gear (**Project Settings**), tick **Show "appsscript.json"
     manifest file in editor**, go back to the editor, open
     `appsscript.json` and replace it with [`appsscript.json`](appsscript.json).
   - Click **Save**.
4. **Create the tabs and the timer.** At the top of the editor, choose the
   `setup` function and click **Run**. Google asks for permission the first
   time: choose the school account, then **Advanced → Go to (project name)** →
   **Allow**. The sheet now has Registrations, Students, Newsletter,
   Newsletter sends and Volunteers tabs, and **Triggers** (the clock icon on
   the left) shows `sendNewsletters` running every 15 minutes.
5. **Settings.** In **Project Settings → Script properties**, add:

   | Property | Value |
   | --- | --- |
   | `SITE_URL` | The website's address with no slash at the end, e.g. `https://jpliboston.github.io/WestwoodChineseSchool`, and later `https://www.westwoodcs.org` |
   | `SCHOOL_EMAIL` | The address that gets a copy of each registration and receives families' replies, e.g. `help@westwoodcs.org` |

6. **Publish it.** Click **Deploy → New deployment**, choose the type
   **Web app**, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy** and copy the **Web app URL** (it ends in `/exec`).
7. **Connect the website.** In the site editor (or in
   `src/_data/site.json`), paste that URL into **Registration system
   address** (`registrationEndpoint`) and save. The site rebuilds in a few
   minutes. The Register buttons then go to the new form, and newsletter
   sign-up boxes appear on the home and Notices pages.
8. **Test it.** Register a made-up family using your own email address,
   check the sheet and the email, then delete the test rows.

“Anyone” only means anyone can *send* a form to the script. Nobody can read
the sheet unless you share it.

## Turning on newsletter emails (for a sheet set up before December 21, 2026)

If the sheet was set up before newsletter sending was added:

1. In the script editor, replace `Code.gs` and `appsscript.json` with the
   new versions from this folder. Save.
2. Choose `setup` and click **Run**. Google asks for permission again,
   because the script now also needs to run on a timer: allow it.
3. Check **Triggers** (clock icon) lists `sendNewsletters`, every 15 minutes.
4. **Deploy → Manage deployments → (pencil) → Version: New version →
   Deploy**, so the website's unsubscribe button works. The web app URL stays
   the same.
5. Test: subscribe your own email on the website, post a short notice with
   **Email this notice to newsletter subscribers** ticked, and wait for it.
   Try its unsubscribe link too.

## Every year

- Update **Classes and fees** (including the fee deadline) and the school year
  on the website first.
- Keeping one sheet is simplest: registration IDs restart for each school
  year (`WCS-2728-0001`), and the newsletter list carries on.
- If you do make a fresh copy for the new year (File → Make a copy copies the
  script too), run `setup` in the copy, repeat steps 5–7, and **delete the
  timer in the old sheet's script** (Triggers → ⋮ → Delete), or subscribers
  get every notice twice. Copy the Newsletter tab across too.

## Changing the code

If you change `Code.gs` here, paste it into the script editor again and
choose **Deploy → Manage deployments → (pencil) → Version: New version →
Deploy**. The web app URL stays the same.

`Fees.gs` must stay an exact copy of `src/assets/js/fees.js` (the website
uses the same calculator to show totals as families fill in the form).
`npm test` checks this, and also runs the script against a pretend Google
environment (`tests/apps-script.test.js`).

## Questions families may ask

- **“I didn’t get an email.”** Check the Registrations sheet for their name.
  If they are there, the email went to the address in the Guardian 1 email
  column; ask them to check spam, or forward them the details.
- **“I need to change a class.”** Edit the Students row and email them the new
  total; the sheet is the record.
- **“I didn’t get the notice email.”** Check they’re in the Newsletter tab
  with nothing in **Unsubscribed**, and ask them to check spam and add the
  school address to their contacts.
- **“Please take me off the list.”** Type today’s date in their
  **Unsubscribed** cell.

## If confirmation emails stop sending

Google limits how many emails a script can send each day. If the limit is
reached, registrations are still saved and the family is told on screen that
their registration went through but the email couldn't be sent. Those rows
show **New (email not sent)** in the Status column, so staff can follow up.
