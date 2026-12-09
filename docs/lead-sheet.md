# Save leads to a Google Sheet (5 minutes, free)

1. Open sheets.google.com and create a blank sheet named "CreatedByMohit leads".
2. Extensions, then Apps Script. Delete the sample code, paste in `docs/lead-sheet.gs`, press Save.
3. Press Deploy, then New deployment. Choose type **Web app**. "Execute as": **Me**. "Who has access": **Anyone**. Deploy and allow the permissions it asks for.
4. Copy the **Web app URL** it gives you.
5. Paste that URL into `LEADS_ENDPOINT` in `src/data/studio.ts` (or send it to Claude).

From then on every contact and quote answer is added as a row the moment the visitor continues, and you get an email.

Note: anyone who knows the URL could send data to it, so the script ignores hidden-field spam and caps each field's length. Do not share the URL publicly.
