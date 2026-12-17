/**
 * "Corrections & Amendments" — the paper's own record of changes, newest first.
 * Curated by hand from the git history; add an entry when something ships.
 */

export interface Edition {
  date: string;
  headline: string;
  items: string[];
}

export interface Correction {
  date: string;
  subject: string;
  note: string;
}

export const editions: Edition[] = [
  {
    date: '2026-12-17',
    headline: 'Why I wrote Unscrolled',
    items: [
      'A new Op-Ed, “I Spent Six Years Losing to My Phone. So I Wrote the Book I Needed at Thirteen.”, tells the story behind Unscrolled and links to every edition on Amazon.',
      'The Op-Ed has a new Books filter, and links in articles are now clickable.',
    ],
  },
  {
    date: '2026-11-15',
    headline: 'Every book gets its own page',
    items: [
      'A new Books page lists everything Suraj has written, and Above the Clouds has its own page with the back-cover copy, every edition and its ISBN, and answers to common questions.',
      'Both book pages and the front page now tell search engines, in structured data generated from one source, which books Suraj wrote and where each edition is sold.',
    ],
  },
  {
    date: '2026-11-15',
    headline: 'Above the Clouds is on sale',
    items: ['The novel’s “Get the book” button now opens the Kindle edition on Amazon, with the paperback and hardcover beside it.'],
  },
  {
    date: '2026-11-15',
    headline: 'Two projects updated, fourteen certificates filed',
    items: [
      'richarani.in, the online clinic built for Dr. Richa Rani, is live: the project now links to it, with a fresh screenshot and the clinic dashboard, patient accounts, WhatsApp updates and Vercel hosting in its write-up.',
      'Whiteboard.ai’s write-up now covers interview mode with session replay, Razorpay plans and the security hardening.',
      'New in the archive: NPTEL Natural Language Processing, Ideathon 3.0 (II position), the ISRO Bharatiya Antariksh Hackathon, three Udemy courses (SQL Bootcamp, Speech Recognition with Python, Enterprise Ontology Engineering), Nestlé’s Resilience course and seven LinkedIn Learning AI courses.',
      'The archive’s other entries are now compact tiles, so three times as many fit on screen, and there is a single one-page résumé.',
    ],
  },
  {
    date: '2026-11-15',
    headline: 'A novel on the shelf, and a column on Medium',
    items: [
      'The Shelf now carries two books: Above the Clouds, a horror thriller that began as a dream, leads with its cover, back-cover copy and the paperback laid flat; Unscrolled follows.',
      'A new Column section with the latest Medium essays — the newest as the lead story, every other one as a card with its cover and snippet — in place of the YouTube and Instagram section.',
      'Medium replaces YouTube and Instagram in the footer, contact page, command palette and structured data.',
    ],
  },
  {
    date: '2026-11-01',
    headline: 'The author files more than code',
    items: [
      'A new Book section for Unscrolled, a book on taking your attention back — cover, back-cover copy and what is inside. It reads “coming soon” until the listing is live.',
      'A Hire Me section with the four services offered on Fiverr, priced by tier.',
      'A DEV section right below the book: the dev.to/suraj_nandan numbers, the latest piece as the lead story, and the two running series, refreshed live.',
      'Role tags under the name — Developer, Programmer, AI Engineer, Writer, Book Author, Creator — each linking to the section that proves it, and a new On Screen section with the YouTube channel and Instagram.',
      'Mercor added to the Experience record, and DEV, Fiverr and Gumroad added to the footer, contact page and command palette.',
      'The Ask-the-Editor assistant now knows about the book, the services, the guides and the DEV articles.',
    ],
  },
  {
    date: '2026-10-07',
    headline: 'A penguin joins the staff',
    items: [
      'Scroll down the page and a small penguin perches on the back-to-top button. It watches your cursor, and reacts if you poke it.',
    ],
  },
  {
    date: '2026-10-04',
    headline: 'Two new projects on the shelf',
    items: [
      'Added Whiteboard.ai — a collaborative system-design whiteboard with AI architecture review — and a telemedicine booking site for a solo physician, both source-only for now.',
      'Published a full case study for Whiteboard.ai — sync, durability, the AI review pipeline, private rooms, billing, and what is still unverified.',
      'Projects may now omit a live demo; their pages show the source link alone.',
    ],
  },
  {
    date: '2026-09-25',
    headline: 'Campus Winner, ACG Pack A Pitch 2.0',
    items: [
      'Added to Notable Achievements: Campus Winner in the Technology & Engineering category, for an AI-first pharmaceutical glass-vial inspection concept built with Aditya Idnani and Lavanya Saxena.',
    ],
  },
  {
    date: '2026-09-24',
    headline: 'One name, one identity',
    items: [
      'A single headline everywhere — Suraj Nandan, Full-Stack & AI Engineer — and a new share card to match.',
      'Structured data that ties every page and profile to the same person.',
      'A plain-text summary for crawlers that don’t run JavaScript, and an llms.txt for AI assistants.',
    ],
  },
  {
    date: '2026-09-24',
    headline: 'Live captures, a few hidden extras, and this page',
    items: [
      'Fourteen projects now play a short scroll-through of the live site — hover a card, or open its page.',
      'This changelog, and a corrections column below it.',
      'Some things are hidden. Readers who know the old cheat codes may find one.',
      'Privacy-friendly page analytics (no cookies).',
    ],
  },
  {
    date: '2026-09-24',
    headline: 'Case studies for five projects',
    items: [
      'Knot.ai, CardBridge, Hospitality.ai, Job Scheduler and GigShield each get a full write-up: the brief, the approach, a flow diagram, key decisions, lessons and known limits.',
      'The About page now talks about how I work rather than where.',
    ],
  },
  {
    date: '2026-09-24',
    headline: 'Ask the Editor, the Scoreboard, and a better Op-Ed',
    items: [
      'Ask the Editor: an AI assistant that answers questions about my work from this site’s own pages.',
      'The Scoreboard: live LeetCode stats and a year of GitHub contributions.',
      'Skills are cross-referenced — pick one to see every project, role and article that used it.',
      'Articles gained an RSS feed, share links, earlier/later navigation and their own preview cards.',
      'Today’s date on the masthead, a searchable certificate archive, and “Print this edition”.',
    ],
  },
  {
    date: '2026-09-24',
    headline: 'A faster, clearer front page',
    items: [
      'The portrait went from 2.9 MB to 150 KB and the main script from 564 KB to 359 KB; sections below the fold now load on demand.',
      'The opening animation plays once per visit and can be skipped with any key.',
      'Dialogs keep keyboard focus, the navigation follows the page order, and skills are graded by how they’re used instead of percentages.',
      'Seventeen certificate links that pointed at the wrong file now open the right document.',
    ],
  },
  {
    date: '2026-09-10',
    headline: 'Every project gets its own page',
    items: [
      'Projects and articles moved to their own addresses, pre-rendered for search engines and link previews.',
      'Real screenshots of each live site, a proper 404 page, and the Berry Stenley experience certificate.',
    ],
  },
  {
    date: '2026-08-09',
    headline: 'Search housekeeping',
    items: ['An automatically generated sitemap and richer metadata for search engines.'],
  },
  {
    date: '2026-07-23',
    headline: 'The Op-Ed opens',
    items: ['A blog of case studies and technical write-ups, and a GitHub activity supplement.'],
  },
  {
    date: '2026-07-22',
    headline: 'The certificate archive',
    items: ['Every certificate filed by category, with an in-page viewer.'],
  },
  {
    date: '2026-07-07',
    headline: 'Rebuilt from scratch',
    items: ['The portfolio was redesigned and rebuilt from a clean slate.'],
  },
  {
    date: '2026-03-21',
    headline: 'LeetCode on the record',
    items: ['LeetCode profile linked from the front page and the contact section.'],
  },
  {
    date: '2026-02-23',
    headline: 'Indexed',
    items: ['Sitemap and search-engine indexing.'],
  },
  {
    date: '2026-02-01',
    headline: 'First edition',
    items: ['The portfolio goes to press.'],
  },
];

export const corrections: Correction[] = [
  {
    date: '2026-09-24',
    subject: 'Building CardBridge',
    note: 'The article has been rewritten to match the code: it now uses the real transaction states and notes that the escrow and KYC providers are stubbed in the prototype.',
  },
  {
    date: '2026-09-24',
    subject: 'GigShield',
    note: 'The article now credits the three-person team, describes my part specifically, and notes that payouts are simulated. Its date has been corrected to April 2026.',
  },
  {
    date: '2026-09-24',
    subject: 'Credentials on file',
    note: 'The count on the About page is now taken directly from the certificate archive.',
  },
];
