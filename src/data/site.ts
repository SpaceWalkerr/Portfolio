/**
 * Site-wide facts shared by the navbar, footer, command palette and copy —
 * one source so the sections, location and dates can't drift apart again.
 */

/** Public location — city and country only. */
export const LOCATION = 'Kishanganj, India';
export const CITY = 'Kishanganj';

/** Year the first line of production code shipped — "Est." on the masthead. */
export const CAREER_START_YEAR = 2023;
export const yearsBuilding = () => new Date().getFullYear() - CAREER_START_YEAR;

/** Storefronts and writing platforms — one source for the footer, contact block, palette and feeds. */
export const PROFILES = {
  devto: 'https://dev.to/suraj_nandan',
  fiverr: 'https://www.fiverr.com/surajnandan7',
  gumroad: 'https://surajnandan.gumroad.com',
  medium: 'https://medium.com/@suraj-nandan',
} as const;
export const DEVTO_USERNAME = 'suraj_nandan';

/**
 * The roles shown as tags under the name on the hero. Each links to the section that proves it.
 * Keep the labels short — they are also used in the structured data and the assistant's brief.
 */
export const ROLES = [
  { label: 'Developer', to: 'projects' },
  { label: 'Programmer', to: 'github' },
  { label: 'AI Engineer', to: 'experience' },
  { label: 'Writer', to: 'dev' },
  { label: 'Book Author', to: 'book' },
  { label: 'Essayist', to: 'medium' },
] as const;

/**
 * Home-page sections, in the order they appear on the page. The footer and the palette list them all;
 * the menu shows only the five with `inMenu`. `under` is the menu link to mark while reading a section
 * that has no link of its own.
 */
export const sections = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work', inMenu: true },
  { id: 'projects', label: 'More projects', under: 'work' },
  { id: 'experience', label: 'Experience', under: 'work' },
  { id: 'book', label: 'Books', inMenu: true },
  { id: 'writing', label: 'Writing', inMenu: true },
  { id: 'about', label: 'About', inMenu: true },
  { id: 'certifications', label: 'Certificates', under: 'about' },
  { id: 'guides', label: 'Guides' },
  { id: 'contact', label: 'Contact', inMenu: true },
] as const;

export type SectionId = (typeof sections)[number]['id'];
