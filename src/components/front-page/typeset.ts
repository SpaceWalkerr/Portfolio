import { books } from '../../data/book';
import { projects } from '../../data/projects';
import { CAREER_START_YEAR, CITY } from '../../data/site';
import { alsoInside, type Edition } from './editions';

/**
 * Sets one newspaper front page in type on a 2D canvas. The scene wraps the canvas around a 3D
 * sheet, so everything here is in page units and the fold sits exactly halfway down.
 */

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PageSize {
  /** Page width */
  w: number;
  /** Height of one half; the page is twice this */
  half: number;
  compact: boolean;
}

export interface Ink {
  paper: string;
  ink: string;
  mute: string;
  accent: string;
}

/** Phones get a narrower page with larger type instead of a shrunken broadsheet. */
export const WIDE: PageSize = { w: 1500, half: 1240, compact: false };
export const COMPACT: PageSize = { w: 1000, half: 1010, compact: true };

const DISPLAY = '"Archivo Press"';
const SERIF = '"Newsreader Variable"';
const MONO = '"Space Mono"';

export const loadPressFonts = () =>
  Promise.all(
    [
      `900 extra-condensed 40px ${DISPLAY}`,
      `900 40px ${DISPLAY}`,
      `400 30px ${SERIF}`,
      `600 30px ${SERIF}`,
      `italic 400 30px ${SERIF}`,
      `400 20px ${MONO}`,
    ].map((f) => document.fonts.load(f))
  ).catch(() => undefined);

type Ctx = CanvasRenderingContext2D;

const rule = (c: Ctx, x: number, y: number, w: number, h: number) => c.fillRect(x, y, w, h);

/** Narrowest cut first: a line of any length can fill the measure without growing too tall. */
const STRETCH = ['extra-condensed', 'condensed', 'semi-condensed', 'normal', 'semi-expanded', 'expanded'];
const CAP = 0.69;

/** Sets a line to exactly `width`, picking the cut of the typeface that keeps the capitals near `cap`. */
const setHeadline = (c: Ctx, text: string, x: number, top: number, width: number, cap: number) => {
  let size = 0;
  for (const stretch of STRETCH) {
    c.font = `900 ${stretch} 100px ${DISPLAY}`;
    size = (100 * width) / c.measureText(text).width;
    c.font = `900 ${stretch} ${size}px ${DISPLAY}`;
    if (size * CAP <= cap) break;
  }
  const height = Math.min(size * CAP, cap);
  c.save();
  c.translate(x, top + height);
  // The widest cut may still be too tall for a very short line; squash it the last few percent
  c.scale(1, height / (size * CAP));
  c.fillText(text, 0, 0);
  c.restore();
  return height;
};

/** Justified text poured through columns, with a dropped capital at the start. */
const setColumns = (c: Ctx, text: string, box: Rect, cols: number, gutter: number, size: number, leading: number, ink: Ink) => {
  const w = (box.w - gutter * (cols - 1)) / cols;
  const perCol = Math.floor(box.h / leading);
  const dropLines = 3;
  c.font = `900 condensed ${(leading * (dropLines - 1) + size * 0.66) / CAP}px ${DISPLAY}`;
  const dropW = c.measureText(text[0]).width + 12;
  c.fillStyle = ink.accent;
  c.fillText(text[0], box.x - 3, box.y + leading * (dropLines - 1) + size * 0.78);
  c.fillStyle = ink.ink;
  c.font = `400 ${size}px ${SERIF}`;

  const words = text.slice(1).split(' ');
  let i = 0;
  let more = false;
  for (let col = 0; col < cols; col++) {
    const x = box.x + col * (w + gutter);
    if (col > 0) rule(c, x - gutter / 2, box.y + 2, 1.5, box.h - 6);
    for (let row = 0; row < perCol && i < words.length; row++) {
      const inset = col === 0 && row < dropLines ? dropW : 0;
      if (col === cols - 1 && row === perCol - 1 && c.measureText(words.slice(i).join(' ')).width > w) {
        more = true;
        break;
      }
      const line: string[] = [];
      while (i < words.length && c.measureText([...line, words[i]].join(' ')).width <= w - inset) line.push(words[i++]);
      if (!line.length) line.push(words[i++]);
      const last = i >= words.length;
      const natural = c.measureText(line.join(' ')).width;
      const gap = !last && line.length > 1 ? (w - inset - natural) / (line.length - 1) : 0;
      let cx = x + inset;
      for (const word of line) {
        c.fillText(word, cx, box.y + size * 0.78 + row * leading);
        cx += c.measureText(word + ' ').width + gap;
      }
    }
  }
  if (more) {
    c.font = `italic 600 ${size}px ${SERIF}`;
    c.textAlign = 'right';
    c.fillText('Continued inside', box.x + box.w, box.y + size * 0.78 + (perCol - 1) * leading);
    c.textAlign = 'left';
  }
};

const ROMAN: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const roman = (n: number) => ROMAN.reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, '');

const folio = () => {
  const now = new Date();
  const day = Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86_400_000);
  return {
    date: now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    short: now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    number: `Vol. ${roman(Math.max(1, now.getFullYear() - CAREER_START_YEAR + 1))}, No. ${day}`,
  };
};

/** A small seeded random, so a page keeps the same specks every time it is set */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

/** Newsprint: flecks in the pulp under the ink, and pinholes in the ink itself. */
const pulp = (c: Ctx, w: number, h: number, colour: string, count: number, alpha: number, seed: number) => {
  const rnd = seeded(seed);
  c.fillStyle = colour;
  for (let i = 0; i < count; i++) {
    c.globalAlpha = alpha * rnd();
    const s = 0.7 + rnd() * 1.9;
    c.fillRect(rnd() * w, rnd() * h, s, s * (0.6 + rnd()));
  }
  c.globalAlpha = 1;
};

export interface TypesetInput {
  edition: Edition;
  size: PageSize;
  ink: Ink;
  /** Screenshots by project slug, for the stories below the fold */
  shots: Map<string, HTMLImageElement>;
}

/** Where the lead photograph goes. The scene prints the moving picture there itself. */
export const photoRect = (size: PageSize): Rect =>
  size.compact ? { x: 44, y: 512, w: 912, h: 456 } : { x: 56, y: 716, w: 900, h: 484 };

/** One box per story below the fold, picture and headline together, so the scene can tell which was clicked. */
export const storyRects = ({ w, half, compact }: PageSize): Rect[] =>
  Array.from({ length: 4 }, (_, i) =>
    compact
      ? { x: 44, y: half + 212 + i * 192, w: w - 88, h: 168 }
      : { x: 56 + (i % 2) * 706, y: half + 262 + Math.floor(i / 2) * 478, w: 682, h: 448 }
  );

export const typeset = (c: Ctx, { edition, size, ink, shots }: TypesetInput) => {
  const { w, half, compact } = size;
  const h = half * 2;
  const m = compact ? 44 : 56;
  const measure = w - m * 2;
  const f = folio();
  c.textBaseline = 'alphabetic';
  c.textAlign = 'left';
  c.fillStyle = ink.paper;
  c.fillRect(0, 0, w, h);
  pulp(c, w, h, ink.ink, compact ? 5000 : 9000, 0.13, 7);

  // The next page showing faintly through the sheet
  c.fillStyle = ink.ink;
  c.globalAlpha = 0.022;
  for (let col = 0; col < 5; col++) {
    for (let y = 300; y < h - 80; y += 30) rule(c, m + (col * measure) / 5 + 8, y, measure / 5 - 26 - ((y * 7 + col * 31) % 5) * 9, 11);
  }
  c.globalAlpha = 1;

  // ── Masthead ──
  c.fillStyle = ink.ink;
  const masthead = 'The Nandan Review';
  c.font = `600 100px ${SERIF}`;
  const mastW = compact ? measure : 960;
  const mastSize = (100 * mastW) / c.measureText(masthead).width;
  c.font = `600 ${mastSize}px ${SERIF}`;
  const mastY = compact ? 132 : 164;
  c.fillText(masthead, (w - mastW) / 2, mastY);
  if (!compact) {
    const ear = (x: number, big: string, small: string) => {
      c.textAlign = 'center';
      c.font = `900 extra-condensed 46px ${DISPLAY}`;
      c.fillText(big, x + 88, 118, 152);
      c.font = `italic 400 26px ${SERIF}`;
      c.fillText(small, x + 88, 152);
      c.textAlign = 'left';
      c.lineWidth = 2;
      c.strokeStyle = ink.ink;
      c.strokeRect(x, 62, 176, 112);
    };
    ear(m, `${projects.length} projects`, 'reported inside');
    ear(w - m - 176, `${books.length} books`, 'also in print');
  }
  const ruleY = compact ? 164 : 204;
  rule(c, m, ruleY, measure, 7);
  rule(c, m, ruleY + 12, measure, 2);
  c.font = `400 ${compact ? 24 : 22}px ${MONO}`;
  const folioY = ruleY + 43;
  c.fillText(compact ? f.short : f.date, m, folioY);
  c.textAlign = 'right';
  c.fillText(f.number, w - m, folioY);
  c.textAlign = 'center';
  if (!compact) c.fillText(`${CITY}, India`, w / 2, folioY);
  c.textAlign = 'left';
  rule(c, m, ruleY + 60, measure, 2);

  // ── The lead story ──
  let y = ruleY + (compact ? 84 : 88);
  const cap = compact ? 84 : 140;
  for (const line of edition.headline) y += setHeadline(c, line, m, y, measure, cap) + (compact ? 22 : 26);
  c.font = `italic 400 ${compact ? 37 : 46}px ${SERIF}`;
  c.fillText(edition.deck, m, y + (compact ? 28 : 36), measure);
  const photo = photoRect(size);
  c.fillStyle = ink.mute;
  c.fillRect(photo.x, photo.y, photo.w, photo.h);
  c.fillStyle = ink.ink;
  if (!compact) {
    const x = photo.x + photo.w + 36;
    setColumns(c, edition.body, { x, y: photo.y, w: w - m - x, h: photo.h }, 1, 32, 29, 37.2, ink);
  }

  // ── Below the fold ──
  const top = half + (compact ? 54 : 64);
  rule(c, m, top, measure, 7);
  rule(c, m, top + 12, measure, 2);
  setHeadline(c, 'Also in this edition', m, top + 44, measure, compact ? 84 : 118);
  const stories = alsoInside(edition.slug);
  const plates: { shot?: HTMLImageElement; plate: Rect }[] = [];
  storyRects(size).forEach((box, i) => {
    const story = stories[i];
    if (!story) return;
    const plate = compact ? { x: box.x, y: box.y, w: 270, h: box.h } : { x: box.x, y: box.y, w: box.w, h: 336 };
    plates.push({ shot: shots.get(story.slug), plate });
    if (compact) {
      const x = plate.x + plate.w + 28;
      const room = box.x + box.w - x;
      c.font = `900 condensed 54px ${DISPLAY}`;
      story.headline.forEach((line, n) => c.fillText(line, x, box.y + 42 + n * 54, room));
      c.font = `italic 400 34px ${SERIF}`;
      c.fillText(story.name, x, box.y + 150, room);
    } else {
      c.font = `900 condensed 50px ${DISPLAY}`;
      c.fillText(story.headline.join(' '), box.x, plate.y + plate.h + 58, box.w);
      c.font = `italic 400 30px ${SERIF}`;
      c.fillText(story.deck, box.x, plate.y + plate.h + 98, box.w);
    }
  });

  // Pinholes where the ink didn't take
  pulp(c, w, h, ink.paper, compact ? 6000 : 12000, 0.55, 11);

  // Pictures go down last, so they stay clean
  c.fillStyle = ink.mute;
  c.strokeStyle = ink.ink;
  c.lineWidth = 2.5;
  for (const { shot, plate } of plates) {
    if (shot) c.drawImage(shot, 0, 0, shot.naturalWidth, (shot.naturalWidth * plate.h) / plate.w, plate.x, plate.y, plate.w, plate.h);
    else c.fillRect(plate.x, plate.y, plate.w, plate.h);
    c.strokeRect(plate.x, plate.y, plate.w, plate.h);
  }
};
