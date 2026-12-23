# The living newspaper redesign: what was done, and how

22 to 23 December 2026. Merged into `main` as pull request 12 and live on surajnandan.in.

## What was made

| Part | What it does | Where |
|---|---|---|
| New front page | Newspapers land on a table, each leading with a real project. Scrolling opens the top paper into the rest of the site | `src/components/front-page/` |
| Project photos and clips | The moving pictures on the papers | `public/press/` |
| Full home page for crawlers | The home page is saved as finished HTML when the site is built | `scripts/prerender.mjs`, `src/App.tsx` |
| Faster first screen | The font for the name loads first, and the visitor's theme is set before anything shows | `index.html` |
| Pictures wait for scrolling | Pictures far down the page no longer load straight away | `<img>` tags in sections and book pages |
| Plain fallback page | Addresses without a saved page get an empty shell, `app.html`, not the home page's text | `vercel.json`, `public/_redirects` |
| SEO report | Every test, result and open problem | [seo-report-2026-12-23.md](seo-report-2026-12-23.md) |

**Removed:** the `/hire` page (it now goes to the home page), the services section, prices, hire links and two dead project links. The Fiverr profile links in the footer and contact section stay.

**Updated:** the LeetCode count, to 940+.

## The process

1. **First design, rejected.** A minimal white redesign was built, turned down and removed.
2. **Research.** Award-winning portfolios were studied, and "Living newspaper" was chosen from the ideas.
3. **One screen first.** Only the front page was built and shown before anything else changed.
4. **Hiring content removed**, step by step, as requested.
5. **Site check.** Links, numbers and features were checked. This found the dead links and the old LeetCode count.
6. **SEO tests.** All 38 pages were tested for tags, structured data, links, accessibility and speed, and compared with the live site.
7. **Top two problems fixed:** the slow name on phones, and the almost empty home page for crawlers.
8. **A hidden problem found on the way.** Phones were loading up to 41 pictures from far down the page. The cause was `src` being written before `loading="lazy"`: while one section waits for another, Chrome then loads the picture at once. Writing `loading` first fixes it.
9. **One idea tried and dropped.** Reusing the saved page's elements was meant to reduce work for the phone. It measured slower, so the simpler version was kept.
10. **Retest, commit, push, pull request, merge.** The live site was then checked.

## Results

Home page on a slowed-down phone profile:

| | Before the fixes | After | Live site after the merge |
|---|---|---|---|
| Name appears | 5.2 s | 2.1 s | 2.0 s |
| Words without JavaScript | 234 | 5,456 | Full page confirmed |
| Pictures from lower down loaded early | up to 41 | 0 | 0 |

"Before the fixes" is the new design before step 7. The old live design took 3.6 s to show its main heading.

Also confirmed live: the main pages open, `/hire` goes to the home page, unknown addresses answer 404 (made-up project and blog addresses still answer 200, see below), and the chat service reports ready.

## Working on the site

- `npm run dev` starts the site locally.
- `npm run typecheck` and `npm run lint` check the code.
- `npm run build` refreshes the DEV and Medium articles, sitemap and feeds, builds the site, then saves every page as HTML. It rewrites some tracked files. The page-saving step fails on Windows (`spawn npm ENOENT`) but runs on Vercel.
- Merging into `main` puts the site live.
- In any `<img>`, write `loading="lazy"` before `src`.

## Still open

- 13 project pages have only 50 to 86 words. They need real details from Suraj.
- 17 page titles are too short and 13 are too long.
- Made-up project and blog addresses answer "200 OK" instead of 404.
- Whiteboard.ai uses a stock photo.
- Some text is too small, or too faint in the Sepia and Night themes.
- The phone menu sometimes stops past a heading.
- Sending a real contact message, and the chat assistant's answers, have not been tested.
- Google Search Console, Amazon Author Central and Goodreads: see [book-seo-checklist.md](book-seo-checklist.md).
