# Save leads to a Google Sheet (5 minutes, free)

1. Open sheets.google.com and create a blank sheet named "CreatedByMohit leads".
2. Extensions, then Apps Script. Delete the sample code, paste in `docs/lead-sheet.gs`, press Save.
3. Press Deploy, then New deployment. Choose type **Web app**. "Execute as": **Me**. "Who has access": **Anyone**. Deploy and allow the permissions it asks for.
4. Copy the **Web app URL** it gives you.
5. Paste that URL into `LEADS_ENDPOINT` in `src/data/studio.ts` (or send it to Claude).

From then on every contact and quote answer is added as a row the moment the visitor continues, and you get an email.

Note: anyone who knows the URL could send data to it, so the script ignores hidden-field spam and caps each field's length. Do not share the URL publicly.

## Booking backend (calendar, Meet link, emails)

The same script now runs the booking system, so visitors book on the website without leaving it.

1. Paste the new `docs/lead-sheet.gs` over your script and save.
2. Turn on the Calendar service, so bookings get a Google Meet link: in the Apps Script editor, click **Services** (the + beside it in the left menu), choose **Google Calendar API**, and click **Add**. Without this the booking still works, but the invite has no video link.
3. Check the working week at the top of the script (`WORK_DAYS`, `WORK_START`, `WORK_END`, `SLOT_MINUTES`, `MIN_NOTICE_HOURS`) and change it if you like.
4. Run `testSlots` once (function list, then Run) and approve the permissions. The log should list your free days.
5. **Deploy, Manage deployments, pencil, New version, Deploy.** The address stays the same.
6. Open `<your web app address>?action=slots` in a browser. You should see JSON with your free days.

How it works: the page asks `?action=slots` for your real free times, and `?action=book` creates the event, emails the customer and you, and saves a `booking` row with the visitor's source. If the script is unreachable, the page falls back to the old WhatsApp request form.

### WhatsApp later
Add the script properties `WA_TOKEN` (permanent token) and `WA_PHONE_ID` (WhatsApp Business phone number id), and optionally `WA_OWNER` (your number with country code, digits only). Create two approved message templates in Meta Business Manager named `booking_confirmed` (variables: name, time) and `new_booking_alert` (variables: name, time, company). Nothing else needs changing.


## UTM report (visits, clicks and leads per link)

The website now records each new visit and each key click (reserve button, course links, call and WhatsApp clicks) in a new **Events** tab, with the UTM source, medium, campaign and content of the link the person came from.

1. Paste the newest `lead-sheet.gs` into your Google Script and **Deploy > Manage deployments > edit > New version**.
2. In the script editor choose `buildUtmReport` and press Run (allow access if asked).
3. Open the **UTM Report** tab. It fills from the Events and Leads tabs and updates itself. It shows visits by channel, by source/campaign/content, key clicks, leads per campaign and landing pages.

Read it by campaign and content (for example `course-launch` and `reel`, `story`, `ad-1`): visits tell you who came, clicks tell you who wanted in, leads tell you who gave details.
