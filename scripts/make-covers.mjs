// Draws an explanatory SVG cover for each article: public/blog/<slug>/cover.svg
// plus a 1200x630 cover-og.png for social previews (needs Playwright).
//   node scripts/make-covers.mjs            draw every cover below
//   node scripts/make-covers.mjs <slug>     draw one
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs'

const G = '#A5FF82', G2 = '#7EDB5C', W = '#F7F7F7', DIM = '#8E9894', BG = '#10150A'
const FONT = "Inter, 'Segoe UI', system-ui, -apple-system, Helvetica, Arial, sans-serif"
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')

const card = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 30}" fill="${o.fill ?? 'rgba(255,255,255,.07)'}" stroke="${o.stroke ?? 'rgba(255,255,255,.2)'}" stroke-width="${o.sw ?? 3}"${o.rot ? ` transform="rotate(${o.rot} ${x + w / 2} ${y + h / 2})"` : ''}${o.dash ? ' stroke-dasharray="14 12"' : ''}/>`
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size ?? 64}" font-weight="${o.w ?? 800}" fill="${o.fill ?? W}" text-anchor="${o.anchor ?? 'start'}" opacity="${o.op ?? 1}" letter-spacing="${o.ls ?? -1}">${esc(s)}</text>`
const line = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c ?? G}" stroke-width="${o.sw ?? 8}" stroke-linecap="round"${o.dash ? ' stroke-dasharray="4 18"' : ''} opacity="${o.op ?? 1}"/>`
const arrow = (x1, y1, x2, y2, o = {}) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 26
  const p = [[x2, y2], [x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5)], [x2 - h * Math.cos(a + 0.5), y2 - h * Math.sin(a + 0.5)]].map(q => q.join(',')).join(' ')
  return `${line(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), o)}<polygon points="${p}" fill="${o.c ?? G}" opacity="${o.op ?? 1}"/>`
}
const circ = (cx, cy, r, o = {}) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.fill ?? 'none'}" stroke="${o.stroke ?? 'none'}" stroke-width="${o.sw ?? 4}" opacity="${o.op ?? 1}"/>`
const tick = (cx, cy, r, c = G) => `${circ(cx, cy, r, { fill: c })}<path d="M${cx - r * .42} ${cy + r * .02} L${cx - r * .1} ${cy + r * .36} L${cx + r * .46} ${cy - r * .32}" fill="none" stroke="#04140A" stroke-width="${r * .24}" stroke-linecap="round" stroke-linejoin="round"/>`
const cross = (cx, cy, r, c = DIM) => `${circ(cx, cy, r, { stroke: c, sw: 5 })}<path d="M${cx - r * .36} ${cy - r * .36} L${cx + r * .36} ${cy + r * .36} M${cx + r * .36} ${cy - r * .36} L${cx - r * .36} ${cy + r * .36}" stroke="${c}" stroke-width="${r * .2}" stroke-linecap="round"/>`
const pill = (x, y, w, h, s, o = {}) => `${card(x, y, w, h, { r: h / 2, fill: o.fill ?? G, stroke: o.stroke ?? 'none' })}${t(x + w / 2, y + h / 2 + (o.size ?? 44) * .34, s, { size: o.size ?? 44, fill: o.tc ?? '#04140A', anchor: 'middle', ls: 0 })}`
const head = (s, sub) => `${t(100, 140, s, { size: 84 })}${sub ? t(100, 205, sub, { size: 42, w: 600, fill: DIM, ls: 0 }) : ''}`

function frame(body, seed = 0) {
  const flip = seed % 2 ? 1 : 0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" font-family="${FONT}" role="img">
<defs>
<radialGradient id="g1" cx="${flip ? .12 : .88}" cy=".05" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="${flip ? .9 : .08}" cy="1" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="#fff" opacity=".13"/></pattern>
</defs>
<rect width="1600" height="1000" fill="${BG}"/><rect width="1600" height="1000" fill="url(#dots)"/><rect width="1600" height="1000" fill="url(#g1)"/><rect width="1600" height="1000" fill="url(#g2)"/>
${body}
</svg>`
}

const scenes = {
  'ai-automation-vs-traditional-automation': () => `${head('Rules vs AI', 'Two kinds of automation')}
${card(100, 270, 640, 620)}${t(150, 360, 'Rules', { size: 62 })}
${card(170, 410, 250, 100, { r: 22 })}${t(295, 478, 'If', { size: 52, anchor: 'middle', ls: 0 })}
${arrow(420, 460, 520, 460, { sw: 7 })}${card(520, 410, 170, 100, { r: 22 })}${t(605, 478, 'Do', { size: 52, anchor: 'middle', ls: 0 })}
${t(150, 640, 'Same input,', { size: 52, fill: W })}${t(150, 705, 'same result.', { size: 52, fill: W })}${t(150, 800, 'Fixed and predictable', { size: 38, w: 600, fill: DIM, ls: 0 })}
${card(860, 270, 640, 620, { stroke: G })}${t(910, 360, 'AI', { size: 62, fill: G })}
${card(910, 420, 130, 70, { r: 18, rot: -8 })}${card(1050, 400, 150, 70, { r: 18, rot: 6 })}${card(960, 505, 170, 70, { r: 18, rot: 3 })}
${t(985, 468, 'mail', { size: 34, w: 600, fill: DIM, ls: 0 })}${t(1090, 448, 'photo', { size: 34, w: 600, fill: DIM, ls: 0 })}${t(1010, 553, 'voice note', { size: 34, w: 600, fill: DIM, ls: 0 })}
${arrow(1210, 480, 1320, 480, { sw: 7 })}${tick(1390, 480, 62)}
${t(910, 700, 'Understands', { size: 52 })}${t(910, 765, 'the mess.', { size: 52 })}${t(910, 830, 'Flexible, needs a check', { size: 38, w: 600, fill: DIM, ls: 0 })}
${circ(800, 580, 58, { fill: BG, stroke: 'rgba(255,255,255,.3)' })}${t(800, 598, 'vs', { size: 48, anchor: 'middle', ls: 0 })}`,

  'automate-follow-ups-without-annoying-customers': () => `${head('Follow up, then stop', 'Automated, never pushy')}
${line(160, 560, 1440, 560, { c: 'rgba(255,255,255,.22)', sw: 6 })}
${[0, 1, 2, 3].map(i => `${card(150 + i * 340, 380, 250, 130, { r: 28, fill: i < 2 ? 'rgba(165,255,130,.18)' : 'rgba(255,255,255,.05)', stroke: i < 2 ? G : 'rgba(255,255,255,.2)', dash: i > 1 })}${t(275 + i * 340, 470, ['Hi', 'Day 1', 'Day 3', 'Close'][i], { size: 54, anchor: 'middle', fill: i < 2 ? W : DIM, ls: 0 })}${circ(275 + i * 340, 560, 16, { fill: i < 2 ? G : BG, stroke: i < 2 ? G : DIM })}`).join('')}
${card(610, 640, 360, 130, { r: 28, fill: G, stroke: 'none' })}${t(790, 725, 'They reply', { size: 56, anchor: 'middle', fill: '#04140A', ls: 0 })}
${arrow(790, 640, 790, 585, { sw: 8 })}
${t(1155, 350, 'Never sent', { size: 44, anchor: 'middle', w: 700, fill: DIM, ls: 0 })}
${t(100, 900, 'The moment they answer, the sequence ends.', { size: 50, w: 700, fill: W, ls: 0 })}`,

  'build-buy-or-change-the-process': () => `${head('Change. Buy. Build.', 'In that order')}
${circ(260, 560, 120, { fill: 'rgba(255,255,255,.07)', stroke: 'rgba(255,255,255,.3)' })}${t(260, 575, 'Problem', { size: 46, anchor: 'middle', ls: 0 })}
${[0, 1, 2].map(i => `${arrow(385, 560, 640, 360 + i * 200, { sw: 6, c: i === 0 ? G : 'rgba(255,255,255,.3)' })}${card(660, 290 + i * 200, 780, 150, { r: 34, fill: i === 0 ? 'rgba(165,255,130,.18)' : 'rgba(255,255,255,.05)', stroke: i === 0 ? G : 'rgba(255,255,255,.2)' })}${t(720, 385 + i * 200, ['Change the process', 'Buy a tool', 'Build custom'][i], { size: 54, fill: i === 0 ? W : DIM })}${t(1400, 385 + i * 200, ['first', 'next', 'last'][i], { size: 44, anchor: 'end', w: 700, fill: i === 0 ? G : DIM, ls: 0 })}`).join('')}
${t(100, 930, 'Cheapest and fastest option on top.', { size: 44, w: 600, fill: DIM, ls: 0 })}`,

  'design-systems-for-startups': () => `${head('One set of rules', 'Colour, type, spacing, parts')}
${card(100, 270, 1400, 600)}
${[G, W, '#8E9894', '#2A6B45'].map((c, i) => circ(210 + i * 120, 400, 46, { fill: c })).join('')}${t(150, 500, 'Colour', { size: 40, w: 600, fill: DIM, ls: 0 })}
${t(700, 440, 'Aa', { size: 150, w: 800 })}${t(700, 500, 'Type', { size: 40, w: 600, fill: DIM, ls: 0 })}
${[30, 60, 90, 120].map((h, i) => `<rect x="${1090 + i * 80}" y="${470 - h}" width="50" height="${h}" rx="10" fill="${G}" opacity="${.35 + i * .2}"/>`).join('')}${t(1090, 510, 'Spacing', { size: 40, w: 600, fill: DIM, ls: 0 })}
${pill(150, 600, 300, 100, 'Button', { size: 46 })}${card(500, 600, 420, 100, { r: 24 })}${t(535, 665, 'Input', { size: 42, w: 600, fill: DIM, ls: 0 })}${card(970, 590, 480, 220, { r: 30 })}${t(1010, 660, 'Card', { size: 46 })}${line(1010, 700, 1380, 700, { c: 'rgba(255,255,255,.25)', sw: 8 })}${line(1010, 740, 1250, 740, { c: 'rgba(255,255,255,.15)', sw: 8 })}
${t(150, 800, 'Built once, reused everywhere.', { size: 44, w: 700, ls: 0 })}`,

  'giving-design-feedback': () => `${head('Specific beats vague', 'How to give feedback that helps')}
${bubble(100, 300, 640, 260, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.2)')}${t(150, 410, '"Make it pop."', { size: 66, fill: DIM })}${t(150, 490, 'Nobody knows what to do', { size: 40, w: 600, fill: DIM, ls: 0 })}${cross(690, 330, 44)}
${bubble(860, 400, 640, 400, 'rgba(165,255,130,.16)', G)}${t(910, 510, '"The button is', { size: 58 })}${t(910, 580, 'hard to find on a', { size: 58 })}${t(910, 650, 'phone. Move it up."', { size: 58 })}${t(910, 740, 'Clear, with a reason', { size: 40, w: 600, fill: G, ls: 0 })}${tick(1450, 430, 46)}`,

  'hidden-cost-of-repetitive-business-operations': () => `${head('The work nobody sees', 'Small jobs, repeated all week')}
${[0, 1, 2, 3, 4].map(i => `${card(120 + i * 38, 300 + i * 84, 560, 112, { r: 28, fill: `rgba(10,12,11,.92)`, stroke: `rgba(255,255,255,${.12 + i * .05})` })}${t(170 + i * 38, 372 + i * 84, i === 4 ? 'Re-type the order' : 'Again.', { size: 50, fill: i === 4 ? W : DIM, ls: 0 })}`).join('')}
${arrow(870, 560, 1000, 560, { sw: 8 })}
${circ(1210, 540, 190, { fill: 'rgba(255,255,255,.05)', stroke: 'rgba(255,255,255,.3)', sw: 6 })}${line(1210, 540, 1210, 410, { c: W, sw: 14 })}${line(1210, 540, 1300, 590, { c: G, sw: 14 })}${circ(1210, 540, 16, { fill: W })}
${[0, 1, 2].map(i => `${circ(1090 + i * 120, 790 + i * 20, 12 - i * 2, { fill: G, op: 1 - i * .25 })}`).join('')}
${t(1210, 880, 'Hours leak away', { size: 56, anchor: 'middle', ls: 0 })}`,

  'how-to-replace-spreadsheets-with-connected-systems': () => `${head('Many sheets, one screen', 'Connect the tools you already use')}
${[[110, 300, -7], [330, 380, 5], [150, 560, 4], [380, 620, -6]].map(([x, y, r]) => `${card(x, y, 250, 190, { r: 22, rot: r })}${[0, 1, 2].map(k => line(x + 30, y + 55 + k * 45, x + 220, y + 55 + k * 45, { c: 'rgba(255,255,255,.22)', sw: 5 })).join('')}`).join('')}
${t(300, 880, 'Scattered sheets', { size: 44, w: 700, fill: DIM, ls: 0, anchor: 'middle' })}
${arrow(700, 560, 880, 560, { sw: 9 })}
${card(920, 280, 580, 560, { stroke: G })}${t(970, 370, 'One screen', { size: 56, fill: G })}
${[150, 230, 110, 190].map((w, i) => `<rect x="990" y="${420 + i * 70}" width="${w * 2}" height="34" rx="17" fill="${G}" opacity="${.9 - i * .15}"/>`).join('')}
${t(1210, 810, 'Always up to date', { size: 40, w: 600, fill: DIM, ls: 0, anchor: 'middle' })}`,

  'the-one-thing-startups-get-wrong': () => `${head('Design is decisions', 'Not decoration')}
${card(100, 300, 640, 560)}${t(150, 390, 'Make it pretty', { size: 60, fill: DIM })}${cross(660, 350, 40)}
${circ(250, 580, 90, { fill: 'rgba(255,255,255,.1)' })}${circ(360, 620, 70, { fill: 'rgba(255,255,255,.06)' })}${circ(450, 560, 50, { fill: 'rgba(255,255,255,.1)' })}${t(150, 790, 'Slower, and still unsure', { size: 38, w: 600, fill: DIM, ls: 0 })}
${card(860, 300, 640, 560, { stroke: G })}${t(910, 390, 'Decide fast', { size: 60, fill: G })}
${card(910, 450, 170, 120, { r: 22 })}${t(995, 525, 'Idea', { size: 40, anchor: 'middle', w: 700, ls: 0 })}${arrow(1085, 510, 1150, 510, { sw: 7 })}${card(1150, 450, 170, 120, { r: 22 })}${t(1235, 525, 'Draw', { size: 40, anchor: 'middle', w: 700, ls: 0 })}${arrow(1325, 510, 1380, 510, { sw: 7 })}${tick(1430, 510, 44)}
${t(910, 700, 'Make it visible,', { size: 54 })}${t(910, 765, 'then choose.', { size: 54 })}${t(910, 830, 'Everyone reacts to the same thing', { size: 34, w: 600, fill: DIM, ls: 0 })}`,

  'where-should-a-founder-start-with-ai-automation': () => `${head('Start boring', 'Your first AI project')}
${[['A chatbot for everything', 0.4, false], ['Replace the whole team', 0.4, false], ['The most repetitive job', 1, true]].map(([s, o, on], i) => `${card(100, 300 + i * 190, 1000, 150, { r: 34, fill: on ? 'rgba(165,255,130,.2)' : 'rgba(255,255,255,.04)', stroke: on ? G : 'rgba(255,255,255,.18)', sw: on ? 5 : 3 })}${t(160, 395 + i * 190, s, { size: 60, fill: on ? W : DIM })}${on ? tick(1030, 375 + i * 190, 46) : cross(1030, 375 + i * 190, 40)}`).join('')}
${arrow(1330, 800, 1330, 560, { sw: 10 })}${t(1330, 880, 'Start here', { size: 64, anchor: 'middle', fill: G })}
${t(1330, 330, 'Later', { size: 50, anchor: 'middle', fill: DIM, w: 700, ls: 0 })}`,

  'why-most-business-software-is-hard-to-use': () => `${head('Built for the person', 'Not for the database')}
${card(100, 290, 640, 590)}${t(150, 370, 'Most software', { size: 54, fill: DIM })}
${[0, 1, 2, 3, 4, 5, 6].map(i => `${card(150, 410 + i * 62, i % 3 === 2 ? 540 : 250, 40, { r: 10, fill: 'rgba(255,255,255,.06)', stroke: 'rgba(255,255,255,.14)', sw: 2 })}${i % 3 !== 2 ? card(420, 410 + i * 62, 270, 40, { r: 10, fill: 'rgba(255,255,255,.06)', stroke: 'rgba(255,255,255,.14)', sw: 2 }) : ''}`).join('')}
${t(150, 870, 'Twenty fields, one job', { size: 36, w: 600, fill: DIM, ls: 0 })}
${card(860, 290, 640, 590, { stroke: G })}${t(910, 370, 'Built around you', { size: 54, fill: G })}
${t(910, 520, 'What do you', { size: 60 })}${t(910, 590, 'need to do?', { size: 60 })}
${pill(910, 650, 540, 120, 'Book a visit', { size: 56 })}${t(910, 850, 'One job, one clear step', { size: 36, w: 600, fill: DIM, ls: 0 })}`,
  'website-that-turns-visitors-into-enquiries': () => `${head('Visitor to enquiry', 'Three things on the first screen')}
${card(100, 270, 820, 620)}${card(100, 270, 820, 80, { r: 30, fill: 'rgba(255,255,255,.05)' })}${circ(150, 310, 9, { fill: DIM })}${circ(182, 310, 9, { fill: DIM })}${circ(214, 310, 9, { fill: DIM })}
${t(160, 460, 'Dental clinic', { size: 64 })}${t(160, 535, 'for families.', { size: 64, fill: G })}
${t(160, 595, 'Open six days. Reply within a day.', { size: 34, w: 600, fill: DIM, ls: 0 })}
${pill(160, 650, 440, 110, 'Message us', { size: 48 })}${card(640, 650, 220, 110, { r: 55, fill: 'none', stroke: 'rgba(255,255,255,.3)' })}${t(750, 718, 'Call', { size: 44, anchor: 'middle', w: 700, ls: 0 })}
${t(160, 840, 'What, for whom, how to reach us', { size: 32, w: 600, fill: DIM, ls: 0 })}
${[['1', 'What you do', 410], ['2', 'Who it is for', 560], ['3', 'One easy way in', 710]].map(([n, l, y]) => `${tick(1010, +y, 40)}${t(1090, +y + 18, l, { size: 52, ls: 0 })}`).join('\n')}
${arrow(1010, 790, 1010, 850, { sw: 7 })}${t(1090, 880, 'Enquiry', { size: 64, fill: G })}`,

  'how-fast-should-a-real-estate-agent-reply': () => `${head('Reply first', 'The first minutes count')}
${line(160, 600, 1440, 600, { c: 'rgba(255,255,255,.22)', sw: 6 })}
${[['1 min', 'Instant reply', 1], ['5 min', 'First question', 1], ['1 hour', 'Minimum', 0], ['Next day', 'Too late', 0]].map(([a, b, on], i) => `${card(150 + i * 340, 400, 250, 150, { r: 28, fill: on ? 'rgba(165,255,130,.18)' : 'rgba(255,255,255,.05)', stroke: on ? G : 'rgba(255,255,255,.2)' })}${t(275 + i * 340, 478, a, { size: 52, anchor: 'middle', fill: on ? W : DIM, ls: 0 })}${t(275 + i * 340, 525, b, { size: 30, anchor: 'middle', w: 600, fill: DIM, ls: 0 })}${circ(275 + i * 340, 600, 14, { fill: on ? G : BG, stroke: on ? G : DIM, sw: 4 })}`).join('')}
${pill(150, 700, 780, 120, 'Reply, then ask one question', { size: 44 })}
${t(100, 910, 'Speed starts the conversation.', { size: 50, w: 700, fill: W, ls: 0 })}`,

  'do-you-need-a-crm-for-a-small-team': () => `${head('Do you need a CRM?', 'Start with the smallest fix')}
${[['Shared list', 'One owner, one step', 1], ['Ready-made CRM', 'Common process', 0], ['Built around you', 'Unusual process', 0]].map(([a, b, on], i) => `${card(100 + i * 490, 330, 440, 330, { r: 30, fill: on ? 'rgba(165,255,130,.16)' : 'rgba(255,255,255,.05)', stroke: on ? G : 'rgba(255,255,255,.2)' })}${t(140 + i * 490, 450, a, { size: 40, fill: W, ls: 0 })}${t(140 + i * 490, 505, b, { size: 28, w: 600, fill: DIM, ls: 0 })}${tick(190 + i * 490, 600, 34, on ? G : '#3a4232')}`).join('')}
${arrow(548, 495, 582, 495, { sw: 6 })}${arrow(1038, 495, 1072, 495, { sw: 6 })}
${t(100, 900, 'Fix the process first. Then choose the tool.', { size: 50, w: 700, fill: W, ls: 0 })}`,

  'follow-up-schedule-for-property-leads': () => `${head('Five touches', 'Stay useful, then stop')}
${line(190, 600, 1410, 600, { c: 'rgba(255,255,255,.22)', sw: 6 })}
${[['Minutes', 'Reply', 1], ['Same day', 'Floor plan', 1], ['Next day', 'Two times', 1], ['Day 4', 'Something new', 0], ['Day 12', 'Last note', 0]].map(([a, b, on], i) => `${circ(190 + i * 305, 600, 26, { fill: on ? G : DIM })}${t(190 + i * 305, 520, a, { size: 44, anchor: 'middle', w: 700, ls: 0 })}${t(190 + i * 305, 700, b, { size: 38, anchor: 'middle', w: 600, fill: DIM, ls: 0 })}`).join('\n')}
${pill(150, 790, 760, 110, 'Useful every time', { size: 44 })}`,

  'website-or-landing-page': () => `${head('Website or landing page?', 'Two pages, two jobs')}
${card(100, 290, 640, 480, { stroke: G })}${t(150, 380, 'Landing page', { size: 54, fill: G })}
${card(150, 430, 540, 36, { r: 10, fill: 'rgba(255,255,255,.14)' })}${card(150, 486, 380, 36, { r: 10, fill: 'rgba(255,255,255,.08)' })}
${pill(150, 580, 540, 120, 'One action', { size: 50 })}
${card(860, 290, 640, 480)}${t(910, 380, 'Website', { size: 54 })}
${['Services', 'Work', 'About', 'Contact'].map((l, i) => `${card(910 + (i % 2) * 280, 430 + Math.floor(i / 2) * 145, 260, 125, { r: 20, fill: 'rgba(255,255,255,.06)' })}${t(1040 + (i % 2) * 280, 505 + Math.floor(i / 2) * 145, l, { size: 40, anchor: 'middle', w: 700, ls: 0 })}`).join('\n')}
${t(420, 860, 'Sells one offer', { size: 46, anchor: 'middle', w: 700, ls: 0 })}${t(1180, 860, 'Answers many questions', { size: 46, anchor: 'middle', w: 700, ls: 0 })}`,

  'qualify-property-buyers-three-questions': () => `${head('Three questions', 'Know who to call today')}
${['When do you need to move?', 'How are you planning to pay?', 'What would make you say no?'].map((l, i) => `${card(100, 280 + i * 135, 880, 110, { r: 30, fill: i ? 'rgba(255,255,255,.06)' : 'rgba(165,255,130,.18)', stroke: i ? 'rgba(255,255,255,.2)' : G })}${t(150, 352 + i * 135, l, { size: 50, w: 700, ls: 0 })}`).join('\n')}
${arrow(1010, 470, 1090, 470, { sw: 8 })}
${['Ready', 'Getting ready', 'Early'].map((l, i) => `${tick(1160, 335 + i * 135, 34)}${t(1220, 352 + i * 135, l, { size: 46, w: 700, ls: 0, fill: i ? W : G })}`).join('\n')}
${t(100, 800, 'Ask one at a time.', { size: 50, w: 700, fill: W, ls: 0 })}`,

  'write-down-your-process-before-automating': () => `${head('Write it down first', 'One real job, one page')}
${card(100, 280, 900, 590, { r: 30 })}
${[['Enquiry arrives', 'waits'], ['Copied to the list', 'waits'], ['Owner decides', 'waits'], ['Team calls', '']].map(([a, w], i) => `${circ(165, 365 + i * 135, 26, { fill: w ? 'rgba(255,255,255,.18)' : G })}${t(225, 382 + i * 135, a, { size: 48, w: 700, ls: 0 })}${w ? `${card(740, 330 + i * 135, 200, 72, { r: 36, fill: 'rgba(165,255,130,.18)', stroke: G })}${t(840, 378 + i * 135, w, { size: 36, w: 700, anchor: 'middle', fill: G, ls: 0 })}` : tick(840, 366 + i * 135, 34)}`).join('\n')}
${arrow(1040, 575, 1130, 575, { sw: 8 })}
${t(1170, 545, 'Fix the', { size: 60, w: 700, ls: 0 })}${t(1170, 620, 'waits first', { size: 60, w: 700, fill: G, ls: 0 })}`,

}

// small helpers used above
function bubble(x, y, w, h, fill, stroke) { return `<path d="M${x + 40} ${y} H${x + w - 40} Q${x + w} ${y} ${x + w} ${y + 40} V${y + h - 40} Q${x + w} ${y + h} ${x + w - 40} ${y + h} H${x + 120} L${x + 50} ${y + h + 70} L${x + 70} ${y + h} H${x + 40} Q${x} ${y + h} ${x} ${y + h - 40} V${y + 40} Q${x} ${y} ${x + 40} ${y} Z" fill="${fill}" stroke="${stroke}" stroke-width="4"/>` }

const only = process.argv[2]
let i = 0
for (const [slug, fn] of Object.entries(scenes)) {
  if (only && only !== slug) continue
  mkdirSync(`public/blog/${slug}`, { recursive: true })
  writeFileSync(`public/blog/${slug}/cover.svg`, frame(fn(), i++))
  console.log('cover:', slug)
}

// Social previews need PNG or JPG, not SVG: render each cover at 1200x630 next to it, slightly smaller so no title is cut.
try {
  const { chromium } = await import('playwright')
  const b = await chromium.launch()
  const pg = await b.newPage({ viewport: { width: 1200, height: 630 } })
  for (const slug of Object.keys(scenes)) {
    if (only && only !== slug) continue
    const html = `${process.cwd()}/public/blog/${slug}/.og.html`
    writeFileSync(html, `<body style="margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:#10150A"><img src="cover.svg" style="position:absolute;inset:-60px;width:1320px;height:750px;object-fit:fill;filter:blur(40px)"><img src="cover.svg" style="position:absolute;left:50px;top:-28px;width:1100px;-webkit-mask:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)">`)
    await pg.goto(`file://${html}`)
    await pg.waitForTimeout(150)
    await pg.screenshot({ path: `public/blog/${slug}/cover-og.png` })
    unlinkSync(html)
  }
  await b.close()
  console.log('social previews written')
} catch (e) { console.log('skipped social previews (Playwright not available):', e.message.split('\n')[0]) }
