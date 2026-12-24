import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Github, Pause, Play } from 'lucide-react';
import { SectionMasthead } from './ui/press';
import { editions, type Edition } from './front-page/editions';
import { getProjectBySlug } from '../data/projects';
import { prefersReducedMotion } from '../lib/clips';

/**
 * The five lead projects, straight after the front page. The words come from the same editions as
 * the newspapers, so a paper and its spread can't disagree. Each spread has a layout of its own.
 */

/** The project's own screen in colour. The film is fetched and played only while it is in view. */
const Film = ({ slug, name, className = '' }: { slug: string; name: string; className?: string }) => {
  const box = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [rolling, setRolling] = useState(false);

  useEffect(() => {
    // The saved HTML only needs the still
    if (!box.current || '__prerender' in window) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.35 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = film.current;
    if (!v) return;
    if (near && !paused) {
      if (!v.src) v.src = `/press/${slug}.mp4`;
      v.play().catch(() => undefined);
    } else v.pause();
  }, [near, paused, slug]);

  return (
    <div ref={box} className={`relative aspect-[8/5] overflow-hidden border-2 border-current ${className}`}>
      <img
        loading="lazy"
        src={`/press/${slug}.jpg`}
        alt={`The ${name} website`}
        width={960}
        height={600}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <video
        ref={film}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => setRolling(true)}
        className={`absolute inset-0 h-full w-full object-cover ${rolling ? '' : 'invisible'}`}
      />
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? `Play the ${name} film` : `Pause the ${name} film`}
        className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center bg-ink text-paper transition-colors hover:bg-oxblood"
      >
        {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      </button>
    </div>
  );
};

const Headline = ({ edition, className = '' }: { edition: Edition; className?: string }) => (
  <h3 className={`font-display font-black leading-[0.95] tracking-[-0.03em] ${className}`}>
    <Link to={`/projects/${edition.slug}`} className="decoration-[0.06em] underline-offset-[0.12em] hover:underline">
      {edition.headline[0]} <span className="lg:block">{edition.headline[1]}</span>
    </Link>
  </h3>
);

const Story = ({ edition, className = '' }: { edition: Edition; className?: string }) => (
  <div className={className}>
    <p className="font-display text-lg font-bold leading-snug">
      {edition.name}. <span className="font-medium">{edition.deck}</span>
    </p>
    <p className="mt-3 max-w-[62ch] font-editorial text-[17px] leading-relaxed">{edition.body}</p>
  </div>
);

const Fact = ({ edition, className = '' }: { edition: Edition; className?: string }) => (
  <p className={className}>
    <span className="block font-display text-6xl font-black leading-none tracking-[-0.04em] sm:text-7xl">
      {edition.fact.value}
    </span>
    <span className="mt-2 block max-w-[30ch] font-editorial text-lg italic leading-snug">{edition.fact.label}</span>
  </p>
);

const link =
  'inline-flex min-h-[44px] items-center gap-2 font-display text-[15px] font-bold underline sm:text-base decoration-2 underline-offset-4 hover:decoration-4';

const Links = ({ edition, className = '' }: { edition: Edition; className?: string }) => {
  const project = getProjectBySlug(edition.slug);
  return (
    <div className={`flex flex-wrap gap-x-4 gap-y-1 sm:gap-x-7 ${className}`}>
      <Link to={`/projects/${edition.slug}`} className={link}>
        Read the story<span className="sr-only"> of {edition.name}</span>
        <ArrowRight size={17} aria-hidden="true" />
      </Link>
      {project?.liveDemo && (
        <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className={link}>
          Open the site<span className="sr-only"> of {edition.name}</span>
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
      {project?.github && (
        <a href={project.github} target="_blank" rel="noopener noreferrer" className={link}>
          Code<span className="sr-only"> of {edition.name}</span>
          <Github size={16} aria-hidden="true" />
        </a>
      )}
    </div>
  );
};

const Spread = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <article className={className}>
    <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:px-12">{children}</div>
  </article>
);

const LeadStories = () => {
  const [whiteboard, clinic, knot, hospitality, cardbridge] = editions;

  return (
    <section id="work" className="relative overflow-hidden bg-paper text-ink">
      <div className="mx-auto w-full max-w-7xl px-5 pt-20 sm:px-8 sm:pt-24 lg:px-12">
        <SectionMasthead headline="Lead stories" />
      </div>

      {/* The splash: headline across the page, the drill playing under it */}
      <article className="mx-auto w-full max-w-7xl px-5 pb-14 sm:px-8 sm:pb-20 lg:px-12">
        <Headline edition={whiteboard} className="text-[2.75rem] sm:text-7xl lg:text-[6.25rem] xl:text-[7.25rem]" />
        <Film slug={whiteboard.slug} name={whiteboard.name} className="mt-8 lg:mt-10" />
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <Fact edition={whiteboard} className="lg:col-span-4" />
          <div className="lg:col-span-8">
            <Story edition={whiteboard} />
            <Links edition={whiteboard} className="mt-4" />
          </div>
        </div>
      </article>

      {/* Half and half, words first */}
      <Spread className="border-t-2 border-ink">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <Headline edition={clinic} className="text-[2.75rem] sm:text-6xl lg:text-5xl xl:text-7xl" />
            <Story edition={clinic} className="mt-6" />
            <Links edition={clinic} className="mt-4" />
          </div>
          <div className="lg:col-span-7">
            <Film slug={clinic.slug} name={clinic.name} />
            <Fact edition={clinic} className="mt-6" />
          </div>
        </div>
      </Spread>

      {/* Printed in reverse */}
      <Spread className="bg-ink text-paper">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-12">
          <Film slug={knot.slug} name={knot.name} className="lg:col-span-8" />
          <Fact edition={knot} className="self-end lg:col-span-4" />
          <Headline edition={knot} className="order-first lg:order-none text-[2.75rem] sm:text-6xl lg:col-span-6 lg:text-5xl xl:text-7xl" />
          <div className="lg:col-span-6">
            <Story edition={knot} />
            <Links edition={knot} className="mt-4" />
          </div>
        </div>
      </Spread>

      {/* Three columns under one line */}
      <Spread>
        <h3 className="font-display text-[2.75rem] font-black leading-[0.95] tracking-[-0.03em] sm:text-6xl lg:text-center xl:text-[4.75rem]">
          <Link to={`/projects/${hospitality.slug}`} className="decoration-[0.06em] underline-offset-[0.12em] hover:underline">
            {hospitality.headline.join(' ')}
          </Link>
        </h3>
        <div className="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-12">
          <Film slug={hospitality.slug} name={hospitality.name} className="lg:order-2 lg:col-span-6 lg:self-start" />
          <Story edition={hospitality} className="lg:order-1 lg:col-span-3" />
          <div className="lg:order-3 lg:col-span-3">
            <Fact edition={hospitality} />
            <Links edition={hospitality} className="mt-6" />
          </div>
        </div>
      </Spread>

      {/* The deal, step by step */}
      <Spread className="border-t-2 border-ink">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <Film slug={cardbridge.slug} name={cardbridge.name} className="lg:col-span-6" />
          <Headline edition={cardbridge} className="order-first lg:order-none text-[2.75rem] sm:text-6xl lg:col-span-6 lg:text-5xl xl:text-7xl" />
        </div>
        <ol className="mt-10 grid grid-cols-2 border-2 border-ink sm:grid-cols-3 lg:grid-cols-6" aria-label="The steps of a CardBridge deal">
          {['Matched', 'Funded', 'Purchased', 'Shipped', 'Delivered', 'Released'].map((step, i) => (
            <li
              key={step}
              className={`-mb-px -mr-px border-b border-r border-ink px-4 py-4 font-display text-lg font-bold ${i === 5 ? 'bg-ink text-paper' : ''}`}
            >
              {step}
            </li>
          ))}
        </ol>
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <Fact edition={cardbridge} className="lg:col-span-4" />
          <div className="lg:col-span-8">
            <Story edition={cardbridge} />
            <Links edition={cardbridge} className="mt-4" />
          </div>
        </div>
      </Spread>
    </section>
  );
};

export default LeadStories;
