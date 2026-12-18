# Course launch: /learn, lead capture, payments and the WhatsApp channel

## What is live
- **/learn** is the sales page. The "Reserve your seat" button opens a two-step modal (name, email, WhatsApp number), saves the lead to your Google Sheet, then sends the person to your TagMango checkout.
- **Soft exit prompt.** A small "Not ready yet? Get a reminder" card. It appears once per visit: on desktop when the mouse leaves through the top of the page, on phones after 40 seconds or a quick scroll back up. It never blocks leaving. Browsers do not allow a site to stop someone closing the tab or pressing back, and sites that hijack the back button are penalised by Google.
- **Tracking.** Every lead row carries its source: channel, source, campaign, landing page, first visit. The Meta Pixel events fire when the pixel id is set: `ViewContent` on load, `Lead` and `InitiateCheckout` on the modal.

## Switch it on (`src/data/studio.ts`)
- `COURSE.checkoutUrl`: your TagMango checkout link. Until it is set, the modal tells people you will WhatsApp them the link.
- `ANALYTICS.metaPixel`: your Meta Pixel id.
- `COURSE.seatsLeft`: leave `null`. Set a number only when it is true. The seat bar is hidden otherwise.
- `COURSE.videoUrl`: the 90-second video (YouTube link). `COURSE.proofImages`: real screenshots (put the files in `public/learn/`).

## Google Apps Script (the backend)
1. Paste the latest `docs/lead-sheet.gs` into your script and save.
2. Project Settings, Script properties, add: `WEBHOOK_KEY` (a long random word), `CHECKOUT_URL` (your TagMango link), `CHANNEL_URL` (your WhatsApp Channel link). Keep the channel link here only. Never put it in the website code, which is public.
3. Deploy, Manage deployments, pencil, New version, Deploy.
4. Run `installFollowUpTrigger` once. It checks every 15 minutes.
5. Run `testPaid` once. A row should appear in a new **Paid Buyers** tab and a welcome email goes to test@example.com.

How it works:
- A row of kind `course` is created when someone clicks Reserve.
- When a payment arrives at `.../exec?source=tagmango&key=YOUR_WEBHOOK_KEY`, the buyer goes into Paid Buyers and gets the welcome email with the channel link.
- 20 minutes after a Reserve click, if the email or phone is not in Paid Buyers, the person gets a follow-up email once. People who paid are skipped, and nobody is messaged twice.

## TagMango
Check in your TagMango dashboard (I could not open it): Integrations or Webhooks, or the Zapier or Make connectors. If it can call a web address when an order is paid, give it the address above. If it cannot, use the fallback: export your buyers (CSV) once a day and paste them into the Paid Buyers tab, columns name, email, phone. The follow-up job reads that tab, so it works the same.
Also check TagMango's own settings for: the payment confirmation email (edit it to mention the WhatsApp channel), the page or message shown after payment (add the channel link there), and a place for your Meta Pixel id so `Purchase` reaches Meta.

## WhatsApp: channel, group or community
- **Channel** (best for what you described): only you can post, followers cannot post, there is no member limit, and followers cannot see each other's numbers. Create it: WhatsApp, Updates tab, the + next to Channels, Create channel, add a name, description and icon. Then channel settings, copy the invite link. Turn off "make this channel discoverable" so it is not listed publicly.
- **Limit:** anyone who has the link can join, so send it only to buyers (email and thank-you message), never on the sales page.
- **Group** with "only admins can send messages": members can see each other, and there is a member cap. Turn on "approve new participants" if you want to check each person.
- **Community** is for several groups under one roof. You do not need it yet.
- **Automatic WhatsApp message with the link:** needs the official WhatsApp Business API (the `WA_TOKEN`, `WA_PHONE_ID` and a template named `course_welcome` with two variables: name, link). Until then the buyer gets the link by email, and from TagMango's confirmation message if you add it there.
