# CreatedByMohit website

React + Vite + TypeScript site for createdbymohit.com, deployed on Vercel from `main`. Voice: a professional team ("we") that knows what to build and what not to; never mention being small or a city in visible copy, plain English, focused on the client's problem. Never invent clients, metrics, prices or testimonials.

## Publishing blog articles

Articles are markdown files in `content/blog/<slug>.md`. Merging a PR that adds one is the approval: Vercel deploys `main` automatically, and the build adds the page to the sitemap, RSS feed, `llms.txt` and per-page SEO tags.

Workflow for a new article (use the installed `blog` skills, e.g. `/blog write`, then `/blog seo-check`, `/blog geo`):

1. Create a branch `blog/<slug>` from `main`. Never push articles straight to `main`.
2. Add `content/blog/<slug>.md` with this frontmatter, then the body:

```
---
title: "Under 60 characters where possible"
description: "70 to 160 characters, written for the search result"
category: "AI & Automation"            # or "Design & Digital Products", "Business Problem Solving"
date: 2026-12-01                       # YYYY-MM-DD, today's date
readTime: "6 min read"
cover: ""                              # optional, e.g. "/blog/<slug>/cover.webp"; images live in public/blog/<slug>/
status: published                      # or draft to keep it out of the site
---
```

3. Body format (a small markdown subset): `## ` and `### ` headings, `- ` and `1. ` lists, `**bold**`, `*italic*`, `` `code` ``, `[text](url)`, fenced code, and images as `![alt](/blog/<slug>/file.webp)` with the caption on the next line. Internal links start with `/`.
4. Write as "we", original and sourced, 800 or more words, answer-first, with at least one link to `/booking` or `/checklist`. No invented statistics. No em dashes.
5. Run `npm run blog:check` and `npm run build`; fix every failure.
6. Open a PR titled `Article: <title>`. The "Blog check" GitHub Action runs `blog:check`. Do not merge it: the owner reviews the preview and merges to publish.

## Settings the owner may change

- `src/data/studio.ts`: `CALENDAR_URL` (Cal.com or Calendly event link; enables the live booking calendar on the homepage and `/booking`), WhatsApp number and social links.
- `src/data/home.ts`: homepage copy (FAQ, industries, services, impact points, calculator defaults).
- `src/data/websites.ts`: the 31 projects shown in the logo slider and work cards.

## Build

`npm run build` runs `tsc`, `vite build`, then `scripts/build-seo.mjs`, which writes per-page HTML (title, description, canonical, social preview, JSON-LD, a `noscript` copy of the content), `sitemap.xml`, `rss.xml`, `llms.txt` and `llms-full.txt` into `dist/`. Regenerate social images with `node scripts/make-og.mjs`.

## Design

Light by default, dark on `[data-theme="dark"]`. Schibsted Grotesk, green accent, flat sections, no decorative cards-in-cards. Run `.claude/skills/impeccable/scripts/impeccable detect <url>` on the built site after UI changes; it should report zero findings. Skills are restored with `npx skills experimental_install`.

## Article cover images

Each article can have a cover at `public/blog/<slug>/cover.webp` (1600x1000, 16:10) and `cover: "/blog/<slug>/cover.webp"` in its frontmatter. Without one, the site draws a branded tile from the title and category. Convert a PNG with: `ffmpeg -i cover.png -vf scale=1600:1000 -c:v libwebp -quality 82 cover.webp`.
