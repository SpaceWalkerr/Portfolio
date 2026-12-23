# Website and SEO report: surajnandan.in

23 December 2026. Covers the new version (branch `living-newspaper`, plus the uncommitted link fixes) and the version that is live today.

## Update, later the same day

Problems 1 and 2 below are fixed in the new version. The rest of this report describes the site before those fixes.

| Home page, slowed-down phone | Before | After |
|---|---|---|
| Name appears | 5.2 s | 2.1 s (one run of 3 to 4 reached 2.8 s) |
| Words a crawler sees without JavaScript | 234 | 5,456 |
| Internal links a crawler sees | 9 | 45 |
| Pictures from further down loaded before scrolling | up to 41 | 0 |

- The last row is a problem this report missed. The live site has it too. All the home page pictures together weigh about 10 MB.
- The first paint is now 1.5 s instead of 0.6 s, because the old page showed a plain loading screen first. Under 1.8 s is good.
- Problem 9, the phone menu, comes and goes. It landed correctly in both versions when retested, so treat it as still open.

## Verdict

The technical base is good: every page opens, is allowed in search, and has its own description, share card and valid structured data. Four things hold it back:

1. The home page shows its main heading slowly on phones. The new front page made this worse.
2. The home page is almost empty to any crawler that doesn't run JavaScript.
3. 13 project pages say too little to rank for anything.
4. The books did not appear in the searches I ran, even when searching the title with the author's name.

The first three can be fixed in the code. The fourth mostly needs work outside the site.

| Area | Result | Why |
|---|---|---|
| Pages, links and features | Good | 38 of 38 pages open; no broken pictures or sideways scrolling |
| Crawling and security | Good | One proper redirect chain, HTTPS everywhere, AI and search crawlers allowed |
| Titles and descriptions | Mixed | All descriptions are fine; 13 titles are too long, 17 too short |
| Content | Mixed | Case studies and articles are solid; 13 project pages are thin |
| Structured data | Good | All of it is valid; one type is repeated where it doesn't belong |
| Speed on phones | Needs work | Home page 5.2 s, book and project pages 2.8 s, article 0.9 s |
| Accessibility | Mixed | Labels and headings are right; small text and weak contrast in places |
| Visibility in search | Weak | Only an old copy of the home page turned up |

## Fix first

### 1. The home page's main heading appears late on phones
On a slowed-down phone profile, the large name takes **5.2 s** to appear in the new version. The live version takes 3.6 s on the same profile. Google counts up to 2.5 s as good and over 4 s as poor.

- **Cause:** the name waits for its own font, and the browser finds that font only after asking for about 40 other files.
- **Fix:** load that font first, and hold back the lower sections' files until the first screen is up.

### 2. Crawlers that don't run JavaScript see almost nothing on the home page
The saved home page holds **239 words**. The finished page has about **5,400**. Google does run JavaScript, but most AI crawlers (ChatGPT, Claude, Perplexity) don't. They also see "Full-Stack & AI Engineer" as the headline, not the books.

- **Cause:** every other page is saved as finished HTML at build time. The home page was left out because of the old typewriter intro, which is now gone.
- **Fix:** save the home page the same way as the rest.

### 3. The books don't show up in search
I ran four searches. The search tool is US-based and isn't Google, so treat this as a hint, not a ranking.

| Search | What came up |
|---|---|
| Suraj Nandan | [Suraj Nandan Kushwaha](https://en.wikipedia.org/wiki/Suraj_Nandan_Kushwaha), a politician, and others. Not you |
| "Above the Clouds" novel Suraj Nandan | Other books with similar titles. Not yours |
| Unscrolled book "Reclaim Your Focus, Time and Ambition" | Several books called "Unscroll". Not yours |
| Your site only | One result: [the home page](https://www.surajnandan.in/), with an old description that doesn't mention the books |

**What to do:** the steps in [book-seo-checklist.md](book-seo-checklist.md) matter more than any code change. In order: Google Search Console (submit the sitemap and request indexing for the four main pages), Amazon Author Central, then Goodreads.

## Fix next

| # | Problem | Fix |
|---|---|---|
| 4 | **13 project pages have only 50 to 86 words:** Internal GPT, AI Academy, Dashboard, InternX, NestFinder, SkyWings, IntelliRideX, Sutan Legal Corp, Luxe, SoleLux, Mausam, Classic Games, City of Noctura | Add the problem, what was built, one hard part and the result: 250+ words each. Needs true details from Suraj |
| 5 | **17 titles are too short to mean anything in search**, such as "Dashboard — Suraj Nandan" | Say what it is, for example "Mausam: Real-Time Weather App — Suraj Nandan" |
| 6 | **Whiteboard.ai uses a stock photo** as its picture and its share image | Use a real screenshot |
| 7 | **Made-up addresses count as real pages.** `/projects/anything` and `/blog/anything` show "Page Not Found" but answer "200 OK" | Answer 404 for unknown projects and articles |
| 8 | **The crossword page (`/puzzle`) looks like a copy of the home page** to crawlers, and isn't in the sitemap | Save it with its own title, or keep it out of search on purpose |
| 9 | **The phone menu can stop too far down.** Projects and Contact landed about 196 px low in the new version, which hid the heading. The live site landed correctly | Keep the DEV section's height steady while fresh articles load |
| 10 | **Small or faint text.** On a phone, 237 pieces of home page text are under 10 px. Sepia theme text and Night theme red reach about 3.8:1 contrast; 4.5:1 is the minimum | Darken Sepia's grey-brown, lighten Night's red, and set a 10 to 11 px floor |

## Small things

- **13 titles are over 60 characters**, so Google may cut them: the home page, both book pages and 10 articles.
- **Every page's share image has the same description** ("Suraj Nandan — Full-Stack & AI Engineer"), whatever the picture shows.
- **The RSS feed shows raw formatting marks** (`##` and `**`) in the Unscrolled article.
- **"Profile page" structured data is on all 38 pages.** It belongs only on the home page.
- **Three certificate photos are 15 to 16 MB each** (Meditech, ArduBotics, BurnOut), and the folder is 126 MB. They load only when someone opens them.
- **"Next paper" ignores clicks for about the first 3 seconds** while the papers land.
- **Footer and breadcrumb links are 15 to 21 px tall** on phones. The recommended minimum is 24 px.
- **The Knot.ai demo was asleep** in this test and didn't answer within 12 seconds. It opened normally yesterday on a second try.

## What passed

- **Pages:** 38 of 38 open with no errors in the new version, and all 38 internal links in the saved pages work. All 39 live pages open too (the extra one is the old hire page).
- **Outside links:** 93 of 109 open. Another 15 (Medium, LinkedIn, LeetCode, Ko-fi, Mercor) block automated checks, so check a few by hand. The last one is the Knot.ai demo above.
- **Build:** all 36 pages and the "not found" page save correctly. This was untested until now.
- **Old /hire address:** goes to the home page, using your real Vercel rules on a local copy.
- **Redirects:** `http` and `www` addresses all end at `https://surajnandan.in`.
- **Page basics:** one title, one description and one main heading on every page, and headings in the right order.
- **Pictures:** every picture has a text description and a set size, so nothing jumps while loading (layout shift 0.00 to 0.02).
- **Structured data:** no broken blocks, valid breadcrumbs, and correct check digits on every ISBN.
- **Share images:** all files exist. Articles and book pages use the full 1200 × 630 card.
- **Crawler access:** Google, Bing, ChatGPT, Claude and Perplexity crawlers all get in.
- **Features:** themes, search menu, project filter, certificate search, experience reports, résumé preview, scroll-to-open paper and the phone menu work. The contact form rejects empty and wrong entries.

## Speed in detail

Middle result of three runs on a slowed-down phone profile (slow 4G, processor slowed four times).

| Page | Main item appears | Blocked time | Download |
|---|---|---|---|
| Home, new | 5.2 s | 0.9 s | 405 KB |
| Home, live | 3.6 s | 0.9 s | 566 KB |
| Unscrolled page, new | 2.8 s | 0.15 s | 667 KB |
| Knot.ai page, new | 2.8 s | 0.08 s | 440 KB |
| Unscrolled article, new | 0.9 s | 0.15 s | 347 KB |

The new version was tested on this computer and the live one over the internet, so the real gap may be a little wider.

## Not tested

- **Google PageSpeed:** its free shared quota had run out. My speed numbers use a similar phone profile but aren't Google's own score.
- **Real visitor speed, Google rankings and clicks:** these need your Search Console account.
- **Links from other websites:** needs a paid tool or Search Console.
- **Sending a real contact message**, and **the chat assistant's answers**. The chat button appears on the live site.
- **The new version on Vercel itself.** Check the preview before merging.
