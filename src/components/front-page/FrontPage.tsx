import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Newspaper } from 'lucide-react';
import { useSectionNav } from '../../hooks/useSectionNav';
import { editions } from './editions';
import type { NewsTable } from './scene';
import './front-page.css';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Without WebGL there is still a front page: the same type, laid flat, with a still photograph. */
const printFlat = async (slot: HTMLElement) => {
  const [{ INKS }, { COMPACT, WIDE, loadPressFonts, photoRect, typeset }] = await Promise.all([
    import('./scene'),
    import('./typeset'),
  ]);
  await loadPressFonts();
  const size = window.innerWidth < 768 ? COMPACT : WIDE;
  const theme = document.documentElement.getAttribute('data-theme') ?? 'day';
  const page = document.createElement('canvas');
  page.width = size.w;
  page.height = size.half;
  page.className = 'fp-flat';
  const c = page.getContext('2d');
  if (!c) return;
  typeset(c, { edition: editions[0], size, ink: INKS[theme] ?? INKS.day, shots: new Map() });
  slot.replaceChildren(page);
  const shot = new Image();
  shot.src = `/press/${editions[0].slug}.jpg`;
  await shot.decode();
  const { x, y, w, h } = photoRect(size);
  c.drawImage(shot, 0, 0, shot.width, (shot.width * h) / w, x, y, w, h);
};

/**
 * The first screen: newspapers thrown onto a table, each one leading with a real project whose
 * photograph moves. Scrolling picks up the top paper and opens it below the fold, until it fills
 * the window and the rest of the site carries on from it.
 *
 * The name, the pitch and the links are ordinary HTML; the canvas is only the paper.
 */
const FrontPage = () => {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const table = useRef<NewsTable | null>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [flat, setFlat] = useState(false);
  const goToSection = useSectionNav();
  const navigate = useNavigate();
  const open = useRef(navigate);
  open.current = navigate;
  const edition = editions[index];

  useEffect(() => {
    if (!stage.current || !canvas.current || !slot.current) return;
    const els = { stage: stage.current, canvas: canvas.current, slot: slot.current };
    let live = true;
    let mine: NewsTable | null = null;

    const progress = () => {
      const el = track.current;
      if (!el) return;
      const room = el.offsetHeight - window.innerHeight;
      const p = room > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / room)) : 0;
      els.stage.style.setProperty('--fp-gone', String(Math.min(1, p / 0.16)));
      els.stage.toggleAttribute('data-opened', p > 0.14);
      mine?.setProgress(p);
    };

    // The saved HTML only needs the words
    if ('__prerender' in window) return;

    // Three.js arrives after the name and the links have painted
    void import('./scene').then(async ({ NewsTable }) => {
      if (!live) return;
      try {
        mine = new NewsTable({
          ...els,
          editions,
          reducedMotion: reducedMotion(),
          onChange: setIndex,
          onOpen: (slug) => open.current(`/projects/${slug}`),
        });
      } catch {
        setFlat(true);
        await printFlat(els.slot);
        return;
      }
      table.current = mine;
      await mine.start();
      if (!live) return;
      progress();
      setReady(true);
    }).catch(() => undefined);

    progress();
    window.addEventListener('scroll', progress, { passive: true });
    window.addEventListener('resize', progress);
    return () => {
      live = false;
      window.removeEventListener('scroll', progress);
      window.removeEventListener('resize', progress);
      mine?.dispose();
      table.current = null;
    };
  }, []);

  const toProjects = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    goToSection('projects');
  };

  return (
    <section id="home" ref={track} className={flat ? 'fp-track fp-still' : 'fp-track'}>
      <div ref={stage} className="fp-stage">
        <h1 className="fp-name">
          <span>Suraj</span> <span>Nandan</span>
        </h1>
        <div ref={slot} className="fp-slot" aria-hidden="true" />
        <canvas ref={canvas} className="fp-canvas" aria-hidden="true" />

        <div className="fp-side fp-pitch">
          <p className="fp-lead">I build web apps, online stores and AI chatbots for small businesses.</p>
          <div className="fp-actions">
            <a href="#projects" onClick={toProjects} className="fp-button">
              See the work
            </a>
          </div>
        </div>

        <div className="fp-side fp-edition">
          <p aria-live="polite" className="fp-lead fp-story">
            {edition.name}
            <span className="fp-note block">{edition.deck}</span>
          </p>
          <div className="fp-actions">
            {!flat && (
              <button type="button" onClick={() => table.current?.next()} disabled={!ready} className="fp-button">
                <Newspaper size={17} aria-hidden="true" />
                <span>
                  Next<span className="fp-long"> paper</span>
                </span>
              </button>
            )}
            <Link to={`/projects/${edition.slug}`} className="fp-link">
              Read the story
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
};

export default FrontPage;
