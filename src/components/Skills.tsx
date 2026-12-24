import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { SubHead } from './ui/press';
import { skillCategories } from '../data/skills';
import { usageFor } from '../lib/skillIndex';

/** "Filed under React" — every project, role and article that used the chosen skill. */
const SkillDossier = ({ skill, onClose }: { skill: string; onClose: () => void }) => {
  const usage = usageFor(skill);
  const group = (label: string, items: { key: string; title: string; to?: string; href?: string; meta?: string }[]) =>
    items.length > 0 && (
      <div>
        <span className="font-monopress text-xs uppercase tracking-[0.08em] text-ink-mute">
          {label} · {items.length}
        </span>
        <ul className="mt-2 divide-y divide-ink/15 border-t border-ink/30">
          {items.map((item) => (
            <li key={item.key}>
              {item.to ? (
                <Link
                  to={item.to}
                  className="group flex items-baseline justify-between gap-3 py-2.5 font-editorial text-[15px] text-ink hover:text-oxblood"
                >
                  <span>{item.title}</span>
                  <span className="shrink-0 font-monopress text-xs uppercase tracking-[0.08em] text-ink-faint group-hover:text-oxblood">
                    {item.meta ?? 'Read'} →
                  </span>
                </Link>
              ) : (
                <div className="flex items-baseline justify-between gap-3 py-2.5 font-editorial text-[15px] text-ink">
                  <span>{item.title}</span>
                  {item.meta && (
                    <span className="shrink-0 font-monopress text-xs uppercase tracking-[0.08em] text-ink-faint">
                      {item.meta}
                    </span>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mt-8 border-2 border-ink bg-paper p-5 sm:p-7"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4 border-b-4 border-double border-ink pb-3">
        <div>
          <h4 className="font-display text-2xl font-black tracking-[-0.02em] sm:text-3xl">{skill}</h4>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="border border-ink/40 p-1.5 text-ink transition-colors hover:border-oxblood hover:text-oxblood"
        >
          <X size={16} />
        </button>
      </div>
      <div className="mt-5 grid gap-8 lg:grid-cols-3">
        {group(
          'Projects',
          usage.projects.map((p) => ({ key: p.slug, title: p.name, to: `/projects/${p.slug}`, meta: p.category }))
        )}
        {group(
          'In the field',
          usage.roles.map((r) => ({ key: r.company, title: `${r.role} — ${r.company}`, meta: r.period || 'Freelance' }))
        )}
        {group(
          'Articles',
          usage.posts.map((p) => ({ key: p.slug, title: p.title, to: `/blog/${p.slug}`, meta: p.readTime }))
        )}
      </div>
    </motion.div>
  );
};

/** Part of the About section. */
const Skills = () => {
  const [selected, setSelected] = useState<string | null>(null);
  const dossierRef = useRef<HTMLDivElement>(null);

  const choose = (skill: string) => {
    setSelected((cur) => (cur === skill ? null : skill));
    // Bring the dossier into view once it has rendered
    requestAnimationFrame(() => dossierRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  };

  return (
    <div id="skills" className="mt-16 scroll-mt-28">
      <SubHead>Skills</SubHead>
      <p className="mt-2 font-editorial text-[17px] text-ink-mute">
        Pick an underlined one to see the projects, jobs and articles that used it.
      </p>

      <dl className="mt-4 border-t-2 border-ink">
        {skillCategories.map((category) => (
          <div key={category.title} className="grid gap-x-10 gap-y-1 border-b border-ink/30 py-3 lg:grid-cols-12">
            <dt className="self-center font-display text-lg font-bold lg:col-span-4">{category.title}</dt>
            <dd className="flex flex-wrap gap-x-6 lg:col-span-8">
              {[...category.skills]
                .sort((a, b) => b.level - a.level)
                .map(({ name }) =>
                  usageFor(name).total > 0 ? (
                    <button
                      key={name}
                      type="button"
                      onClick={() => choose(name)}
                      aria-expanded={selected === name}
                      className={`min-h-[40px] font-editorial text-lg underline underline-offset-4 transition-colors hover:text-oxblood hover:decoration-2 ${
                        selected === name ? 'text-oxblood decoration-2' : 'decoration-ink/40'
                      }`}
                    >
                      {name}
                    </button>
                  ) : (
                    <span key={name} className="flex min-h-[40px] items-center font-editorial text-lg">
                      {name}
                    </span>
                  )
                )}
            </dd>
          </div>
        ))}
      </dl>

      <div ref={dossierRef} className="scroll-mt-24">
        <AnimatePresence mode="wait">
          {selected && <SkillDossier key={selected} skill={selected} onClose={() => setSelected(null)} />}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Skills;
