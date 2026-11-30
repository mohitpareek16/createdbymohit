export const FACTS = [
  { v: '31', l: 'websites and products shipped' },
  { v: '50K+', l: 'people follow our work across LinkedIn, Instagram, Facebook, Threads and X' },
  { v: '2–3', l: 'options for every problem' },
  { v: '₹1L+', l: 'where projects start' },
]

export const IMPACT = [
  { t: 'Every enquiry gets answered', d: 'Calls, WhatsApp, portals and ads land in one list, and each one gets a first reply in minutes instead of the next morning.' },
  { t: 'The work stops depending on one person', d: 'The steps the owner keeps in their head become a system the whole team can run.' },
  { t: 'Numbers without the spreadsheet', d: 'Sales, leads and follow-ups on one screen that updates itself.' },
  { t: 'Hours come back', d: 'Re-typing, chasing and reporting run on their own, so the team spends its time on the work only people can do.' },
  { t: 'You stay in control', d: 'You see 2–3 options, each with a price and a date. Nothing starts without your yes, and you own everything we build.' },
]

export type Industry = {
  key: string
  label: string
  title: string
  problem: string
  fix: string
  builds: string[]
  mock: { a: string; b: string; tag: string }[]
  tools: string[]
}

export const INDUSTRIES: Industry[] = [
  {
    key: 'cafe', label: 'Cafe & restaurant',
    title: 'Orders, bookings and regulars, in one place',
    problem: 'Orders come in on calls, WhatsApp and Zomato. Bookings sit in a notebook. Nobody knows who your regulars are.',
    fix: 'One simple screen for orders and table bookings, automatic WhatsApp confirmations, and a list of customers you can invite back.',
    builds: ['Online menu and table booking', 'WhatsApp order and booking confirmations', 'A regulars list with visit history', 'Daily sales on your phone'],
    mock: [{ a: 'Table for 4, 8:30 pm', b: 'Example booking', tag: 'Confirmed' }, { a: 'Order #214, 2 coffees', b: 'Example order', tag: 'Ready' }, { a: 'Riya visited 6 times', b: 'Example regular', tag: 'Invite' }],
    tools: ['WhatsApp', 'Google Sheets', 'Razorpay', 'Instagram', 'Petpooja'],
  },
  {
    key: 'realestate', label: 'Real estate',
    title: 'Every enquiry answered, every site visit booked',
    problem: 'Leads arrive from portals and ads at night. The first call comes the next day, and warm buyers go quiet.',
    fix: 'Enquiries land in one list, get a reply in minutes, and move from first message to site visit without anyone forgetting.',
    builds: ['One lead list from every portal and ad', 'Instant WhatsApp first reply', 'Site visit booking with reminders', 'Follow-ups that stop when they reply'],
    mock: [{ a: '2 BHK, Vaishali Nagar', b: 'Example enquiry', tag: 'New' }, { a: 'Site visit, Sat 11 am', b: 'Example booking', tag: 'Booked' }, { a: 'Budget 80L, ready to move', b: 'Example lead', tag: 'Warm' }],
    tools: ['WhatsApp', '99acres', 'MagicBricks', 'Meta ads', 'Google Sheets'],
  },
  {
    key: 'retail', label: 'Shop & retail',
    title: 'Stock, orders and billing that agree with each other',
    problem: 'Stock is counted by hand, online and shop sales live in different places, and billing takes the evening.',
    fix: 'Stock that updates itself from every sale, orders from all channels in one list, and bills that go out on their own.',
    builds: ['Live stock across shop and online', 'All orders in one list', 'Automatic bills and payment reminders', 'Low-stock alerts on WhatsApp'],
    mock: [{ a: 'Cotton kurta, size M', b: 'Example item', tag: '3 left' }, { a: 'Invoice #1082', b: 'Example bill', tag: 'Paid' }, { a: 'Order from Instagram', b: 'Example order', tag: 'Packed' }],
    tools: ['Shopify', 'WhatsApp', 'Tally', 'Razorpay', 'Instagram'],
  },
  {
    key: 'agency', label: 'Agency & media',
    title: 'Every project from brief to delivery, in one workspace',
    problem: 'Briefs live in chats, files in five folders, and the founder is the only one who knows where each project stands.',
    fix: 'One workspace where each project moves from brief to delivery, with owners, deadlines and client approvals in one view.',
    builds: ['Project pipeline from brief to delivery', 'Client approvals without the chasing', 'Team workload at a glance', 'Reports that build themselves'],
    mock: [{ a: 'Reel edit, client A', b: 'Example project', tag: 'In review' }, { a: 'Shoot, Friday', b: 'Example task', tag: 'Assigned' }, { a: 'Campaign report, May', b: 'Example report', tag: 'Ready' }],
    tools: ['Google Drive', 'WhatsApp', 'Slack', 'Notion', 'Frame.io'],
  },
]

export const SERVICES = [
  { n: '01', t: 'Websites that bring enquiries', d: 'A site that explains what you do in one look, loads fast on a phone and turns visitors into WhatsApp messages and calls.' },
  { n: '02', t: 'Tools your team uses every day', d: 'Dashboards, admin panels and internal tools built around how your team already works, so the spreadsheets can retire.' },
  { n: '03', t: 'Automation and AI for the boring work', d: 'Follow-ups, reminders, data entry and first replies that run on their own, with a person stepping in when it matters.' },
]

export const PIPE = ['New', 'Replied', 'Visit booked', 'Won']

export const FAQ = [
  { q: 'Who will work on my project?', a: 'A professional team of designers and developers, led by Mohit Pareek. You talk to the people who do the work, not to a sales team.' },
  { q: 'What kind of businesses do you work with?', a: 'Owner-run businesses and growing teams, in any line of work. What matters is not your industry but whether something keeps going wrong in how the work moves. Tell us what it is and we will say honestly whether we can help.' },
  { q: 'How much does a project cost?', a: 'Most projects start from ₹1 lakh. The final price depends on what we build and how fast you need it. You see the price before anything is built.' },
  { q: 'How long does it take?', a: 'Small fixes take two to three weeks. Bigger tools and websites take four to ten weeks. You get a date in the proposal, before we start.' },
  { q: 'We’re not technical. Is that a problem?', a: 'No technical words needed. You tell us what goes wrong in your own words. We translate it into the fix and explain every option in plain English.' },
  { q: 'Who owns what you build?', a: 'You do. The code, the accounts, the data and the domain stay in your name, and we hand over everything at the end.' },
  { q: 'What if we don’t know what we need?', a: 'That is what the 30-minute problem call is for. We look at how the work moves today and suggest the next step, even if it is “don’t build anything yet”.' },
  { q: 'Where do you work with clients?', a: 'Anywhere. We work with clients across India and abroad, over WhatsApp and video calls. We reply within one business day.' },
]

export const INCLUDES = [
  'A 30-minute problem call before anything else',
  '2–3 options, each with a price and a date',
  'Nothing starts without your yes',
  'Design, build, testing and launch',
  'Your code, accounts and data, in your name',
  'Handover and training for your team',
]

export const FEATURED_WORK = ['agrivia', 'ops-kontentmedia', 'kiventures', 'kasbahagafay']

export const PROBLEM_CHIPS = ['Missed leads', 'Manual work', 'Billing', 'No clear numbers', 'Team confusion', 'Something else']
export const BUSINESS_CHIPS = ['Cafe & restaurant', 'Real estate', 'Shop & retail', 'Agency & media', 'Something else']
export const BUDGET_CHIPS = ['₹1–3 lakh', '₹3–10 lakh', '₹10 lakh+', 'Not sure yet']

export const CALC_DEFAULTS = { enquiries: 120, value: 15000, slow: 40, cold: 40, close: 20, people: 3, hours: 2, rate: 300 }
