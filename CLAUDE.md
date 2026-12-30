# CreatedByMohit website

React + Vite + TypeScript site for createdbymohit.com, deployed on Vercel from `main`. Voice: a professional team ("we") that knows what to build and what not to; never mention being small or a city in visible copy, plain English, focused on the client's problem. Never invent clients, metrics, prices or testimonials.

## Branches

This repo has exactly two branches: `main` (live; Vercel deploys it) and `update` (where all work happens). Never create any other branch. Start work with `git fetch origin && git checkout update && git merge origin/main`. To ship, open a PR from `update` to `main`, merge it, then reset `update` to `main` with `git push origin main:update`.

## Publishing blog articles

Articles are markdown files in `content/blog/<slug>.md`. A file with `status: published` goes live when `update` is merged into `main`; Vercel deploys `main` automatically, and the build adds the page to the sitemap, RSS feed, `llms.txt` and per-page SEO tags. The owner approves every article.

Workflow for a new article (use the installed `blog` skills, e.g. `/blog write`, then `/blog seo-check`, `/blog geo`):

1. Work on `update` (see Branches). Do not make an article branch.
2. Add `content/blog/<slug>.md` as a PENDING draft: `status: draft` and `review: pending`. A draft is not published anywhere on the site, so `update` can be merged into `main` at any time without releasing it. Frontmatter:

```
---
title: "Under 60 characters where possible"
description: "70 to 160 characters, written for the search result"
category: "AI & Automation"            # or "Design & Digital Products", "Business Problem Solving"
date: 2026-12-01                       # YYYY-MM-DD, today's date
readTime: "6 min read"
cover: ""                              # optional, e.g. "/blog/<slug>/cover.webp"; images live in public/blog/<slug>/
status: draft                          # becomes published only when the owner approves
review: pending                        # removed when the owner approves
---
```

3. Body format (a small markdown subset): `## ` and `### ` headings, `- ` and `1. ` lists, `**bold**`, `*italic*`, `` `code` ``, `[text](url)`, fenced code, and images as `![alt](/blog/<slug>/file.webp)` with the caption on the next line. No tables. Internal links start with `/`.
4. Write as "we", original and sourced, 800 or more words, answer-first, with at least one link to `/booking` or `/checklist`. No invented statistics. No em dashes.
5. Run `npm run blog:check` and `npm run build`; fix every failure. Commit and push to `update`.
6. Show the article to the owner. Only after the owner approves in chat: set `status: published`, delete the `review:` line, commit, open a PR from `update` to `main`, merge it, then `git push origin main:update`.

## Settings the owner may change

- `src/data/studio.ts`: `CALENDAR_URL` (Cal.com or Calendly event link; enables the live booking calendar on the homepage and `/booking`), WhatsApp number and social links.
- `COURSE` in `src/data/studio.ts`: course price, `offerEnds`, the festival looks and their dates (`seasons`), `opensAt` (paid students needed before the course opens), `paidSoFar` (real number only, `null` hides it) and `isOpen`. Preview a look with `/learn?season=newyear|sankranti|republic|january`.
- `src/data/home.ts`: homepage copy (FAQ, industries, services, impact points, calculator defaults).
- `src/data/websites.ts`: the 31 projects shown in the logo slider and work cards.

## Build

`npm run build` runs `tsc`, `vite build`, then `scripts/build-seo.mjs`, which writes per-page HTML (title, description, canonical, social preview, JSON-LD, a `noscript` copy of the content), `sitemap.xml`, `rss.xml`, `llms.txt` and `llms-full.txt` into `dist/`. Regenerate social images with `node scripts/make-og.mjs`.

## Design

Light by default, dark on `[data-theme="dark"]`. The signature is **the cord** (`src/components/cord/`): one thick green line that starts as a knot (the client's problem) and opens into a straight line (the fix). It appears in the hero, holds up the work, runs through "What we straighten out", links the steps and opens into the contact form. Use it only where it means problem-to-fix or connection, never as decoration. Black ink on paper white, green (`#A5FF82`) only for the cord, results and next steps. Headlines Gabarito, text Inter. No small labels above headings, no decorative cards. Homepage styles are in `src/cord.css`, loaded last. Run `.claude/skills/impeccable/scripts/impeccable detect <url>` on the built site after UI changes; it should report zero findings. Skills are restored with `npx skills experimental_install`.

## Article cover images

Each article can have a cover at `public/blog/<slug>/cover.webp` (1600x1000, 16:10) and `cover: "/blog/<slug>/cover.webp"` in its frontmatter. Without one, the site draws a branded tile from the title and category. Convert a PNG with: `ffmpeg -i cover.png -vf scale=1600:1000 -c:v libwebp -quality 82 cover.webp`.
