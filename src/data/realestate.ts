export const RE_COMPARE = [
  ['Enquiries wait while agents are on visits or asleep', 'A reply goes out within a minute, day or night'],
  ['Follow-ups depend on memory', 'Every lead has a next step and a reminder'],
  ['Agents type listings, messages and reports by hand', 'Drafts are ready, and your team checks and approves'],
  ['The owner asks each agent for updates', 'One daily summary shows leads, visits and deals'],
]

export const RE_STEPS: { title: string; items: [string, string, string][] }[] = [
  { title: 'Getting enquiries', items: [
    ['Enquiry Collector', 'Brings leads from portals, ads, website, calls and WhatsApp into one list', 'No lead gets lost'],
    ['Website Chat Helper', 'Answers visitors and takes their details', 'More visitors become enquiries'],
    ['Social Post Maker', 'Drafts posts, captions and short video scripts from your listings', 'Regular posting with less effort'],
    ['Ad Helper', 'Drafts ads and shows which ones bring real buyers', 'Less wasted ad money'],
    ['Seller Finder', 'Follows up with past clients and owners who may want to sell or rent', 'More properties to sell'],
  ] },
  { title: 'Answering and sorting', items: [
    ['Instant Reply', 'Answers new enquiries by WhatsApp, text or email', 'Buyers hear from you first'],
    ['Call Answerer', 'Picks up missed and after-hours calls and notes what the caller wants', 'No missed opportunity'],
    ['Buyer Checker', 'Asks budget, area, timing and loan needs', 'Agents focus on serious buyers'],
    ['Lead Sharer', 'Gives each lead to the right agent', 'Fair and fast handover'],
    ['Language Helper', 'Replies in the buyer’s language, such as Hindi, Arabic or English', 'Serve more buyers'],
  ] },
  { title: 'Following up', items: [
    ['Follow-up Helper', 'Sends timely messages until the buyer replies or says stop', 'Steady follow-up'],
    ['Old Lead Wake-up', 'Contacts past enquiries who agreed to hear from you', 'Business from leads you already paid for'],
    ['Call Note Taker', 'Writes a short summary after each call', 'No typing, clear history'],
    ['Agent Reminder', 'Tells each agent whom to contact today', 'Nothing is forgotten'],
  ] },
  { title: 'Matching and visits', items: [
    ['Property Matcher', 'Suggests the best listings for each buyer', 'Better options, sooner'],
    ['Visit Booker', 'Books viewings and sends reminders and location', 'Fewer no-shows'],
    ['Visit Feedback', 'Asks buyers what they liked after a visit', 'Know what to show next'],
    ['Area Guide', 'Prepares notes on schools, transport and nearby prices', 'Agents sound well prepared'],
  ] },
  { title: 'Listings', items: [
    ['Listing Writer', 'Turns photos and details into a ready listing', 'Properties go live faster'],
    ['Photo Helper', 'Tidies and sorts photos, and labels any virtual furniture clearly', 'Better looking listings'],
    ['Price Helper', 'Gathers similar sales and rents for the agent to review', 'Stronger price talks'],
    ['Rule Checker', 'Flags missing permit or registration details before publishing', 'Fewer costly mistakes'],
  ] },
  { title: 'Deal and paperwork', items: [
    ['Document Collector', 'Asks for ID and papers and tracks what is missing', 'Less chasing'],
    ['Paperwork Drafter', 'Fills your approved templates for a person to check', 'Hours saved per deal'],
    ['Deal Tracker', 'Shows each deal’s stage and sends updates to buyer and seller', 'Fewer delays and fewer calls'],
    ['Commission and Invoice Helper', 'Tracks amounts due and sends reminders', 'Get paid on time'],
  ] },
  { title: 'After the deal and rentals', items: [
    ['Review and Referral Asker', 'Requests reviews and referrals from happy clients', 'More business by word of mouth'],
    ['Rent Reminder', 'Reminds tenants about rent and renewal dates', 'Fewer late payments'],
    ['Repair Desk', 'Takes tenant complaints and passes them to the right person', 'Less time on the phone'],
  ] },
  { title: 'For the owner or manager', items: [
    ['Daily Summary', 'Sends leads, visits, deals and pending work each morning', 'See the business at a glance'],
    ['Team Coach', 'Shows slow replies and missed follow-ups', 'Help agents improve'],
    ['Office Assistant', 'Answers staff questions from your own listings, prices and policies', 'New agents learn faster'],
  ] },
]

export const RE_MARKETS = [
  { m: 'India', add: 'WhatsApp first, Hindi and local languages, portal leads, site visit booking, channel partner tracking', rules: 'RERA registration details on ads, telecom rules for marketing calls and texts, data protection law' },
  { m: 'Dubai', add: 'Arabic and English, overseas investor follow-up, off-plan project updates, rental renewals', rules: 'Trakheesi permit for property ads; marketing calls only 9 am to 6 pm, with do-not-call checks' },
  { m: 'USA', add: 'Text and email follow-up, listing system and CRM links, open house follow-up', rules: 'Consent before AI voice calls, do-not-call list, state rules, fair housing' },
  { m: 'UK', add: 'Valuation booking, sales and lettings follow-up, tenant repairs', rules: 'Specific consent for automated marketing calls, UK GDPR, anti-money laundering checks' },
]

export const RE_PROCESS = [
  ['Listen', 'We sit with your owner and agents and note every step from enquiry to closing.'],
  ['Show the value', 'We list where time and leads are being lost, and what fixing each one could bring.'],
  ['Agree the plan', 'You choose the helpers. We confirm price and timeline in writing.'],
  ['Build and connect', 'We link them to your WhatsApp, phone, email, website and CRM.'],
  ['Test together', 'Your team tries it with real examples before customers see it.'],
  ['Train and launch', 'We teach your team in simple language.'],
  ['Check and improve', 'We review the results with you every month.'],
]

export const RE_PACKS = [
  { n: 'Never Miss a Lead', g: 'Any agent or broker', items: ['Enquiry Collector', 'Instant Reply', 'Buyer Checker', 'Follow-up Helper'] },
  { n: 'Close More', g: 'Teams with several agents', items: ['Everything in Never Miss a Lead', 'Property Matcher', 'Visit Booker', 'Deal Tracker', 'Daily Summary'] },
  { n: 'Full Office', g: 'Larger agencies and developers’ sales teams', items: ['Chosen helpers across all steps', 'Built around your process', 'Connected to your WhatsApp, phone, email, website and CRM'] },
]

export const RE_CHECKS: Record<string, string[][]> = {
  India: [['RERA registration details', 'Added to every ad'], ['Language', 'Hindi, local languages and English'], ['Channel', 'WhatsApp first'], ['Marketing messages', 'Consent recorded']],
  Dubai: [['Trakheesi permit', 'Added to every ad'], ['Language', 'Arabic and English'], ['Marketing calls', '9 am to 6 pm only'], ['Do-not-call check', 'Done before each call']],
  USA: [['AI voice calls', 'Consent first'], ['Do-not-call list', 'Checked'], ['State rules', 'Applied by state'], ['Fair housing wording', 'Reviewed']],
  UK: [['Marketing calls', 'Specific consent'], ['UK GDPR', 'Applied'], ['Anti-money laundering', 'Checks prompted'], ['Valuations', 'Booked into open slots']],
}

export const RE_SUPPORT = [
  'We reply to problems the same working day.',
  'We watch the system and fix errors and broken connections.',
  'We update it when WhatsApp, portals or your own process change.',
  'We make small changes and train new staff.',
  'If a helper stops, your team can take over by hand while we fix it.',
  'Your data and client list remain yours.',
]
