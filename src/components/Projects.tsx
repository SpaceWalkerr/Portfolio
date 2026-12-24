import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Github } from 'lucide-react';
import { PressSection, SectionMasthead, FilterButton } from './ui/press';
import { editions } from './front-page/editions';
import { projects, projectCategories, type Project } from '../data/projects';

/** Every project that isn't a lead story, as an index. The full write-up lives on each project's page. */
const lead = new Set(editions.map((e) => e.slug));
const others = projects.filter((p) => !lead.has(p.slug));

/** '"Mausam" — Real-Time Weather Application' → 'Real-Time Weather Application' */
const summary = (p: Project) => p.title.split(' — ')[1] ?? p.title;

const iconLink =
  'flex h-11 w-11 items-center justify-center border border-ink/40 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper';

const Shot = ({ project, className = '' }: { project: Project; className?: string }) => (
  <img
    key={project.slug}
    loading="lazy"
    src={project.image}
    onError={(e) => {
      if (e.currentTarget.src !== project.fallbackImage) e.currentTarget.src = project.fallbackImage;
    }}
    alt=""
    decoding="async"
    className={`object-cover object-top ${className}`}
  />
);

const Projects = () => {
  const [filter, setFilter] = useState('All');
  const [shown, setShown] = useState(others[0]);
  const list = filter === 'All' ? others : others.filter((p) => p.category === filter);

  const choose = (next: string) => {
    setFilter(next);
    setShown(next === 'All' ? others[0] : (others.find((p) => p.category === next) ?? others[0]));
  };

  return (
    <PressSection id="projects">
      <SectionMasthead headline="More projects" />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {projectCategories.map((c) => (
          <FilterButton key={c} active={filter === c} onClick={() => choose(c)}>
            {c} <span className="font-medium">{c === 'All' ? others.length : others.filter((p) => p.category === c).length}</span>
          </FilterButton>
        ))}
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-12">
        <ul className="border-t-2 border-ink lg:col-span-7">
          {list.map((p) => (
            <li
              key={p.slug}
              onMouseEnter={() => setShown(p)}
              onFocus={() => setShown(p)}
              className="group relative flex items-center gap-4 border-b border-ink/30 py-3"
            >
              <Shot project={p} className="h-14 w-20 shrink-0 border border-ink lg:hidden" />
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-xl font-black leading-tight tracking-[-0.02em] sm:text-2xl">
                  {/* The link covers the row; the two icons sit above it */}
                  <Link
                    to={`/projects/${p.slug}`}
                    className="decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                  >
                    {p.name}
                  </Link>
                </h3>
                <p className="mt-0.5 font-editorial text-base leading-snug text-ink-mute sm:text-[17px]">{summary(p)}</p>
              </div>
              <div className="relative z-10 flex shrink-0 gap-2">
                {p.liveDemo && (
                  <a href={p.liveDemo} target="_blank" rel="noopener noreferrer" aria-label={`Open the ${p.name} site`} className={iconLink}>
                    <ExternalLink size={17} aria-hidden="true" />
                  </a>
                )}
                {p.github && (
                  <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} code on GitHub`} className={`${iconLink} hidden sm:flex`}>
                    <Github size={17} aria-hidden="true" />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* The picture of whichever row the pointer or the keyboard is on */}
        <div className="hidden lg:col-span-5 lg:block" aria-hidden="true">
          <div className="sticky top-28">
            <Shot project={shown} className="aspect-[4/3] w-full border-2 border-ink" />
            <p className="mt-3 font-editorial text-[17px] text-ink-mute">{shown.tags.slice(0, 6).join(', ')}</p>
          </div>
        </div>
      </div>
    </PressSection>
  );
};

export default Projects;
