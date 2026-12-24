import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, X, Award, ArrowRight } from 'lucide-react';
import { PressSection, SectionMasthead, SubHead, PressTag, textLink } from './ui/press';
import { useDialog } from '../hooks/useDialog';
import { experiences, type ExperienceData } from '../data/experience';
import RichText from './RichText';

const ExperienceModal = ({
  experience,
  onClose,
}: {
  experience: ExperienceData | null;
  onClose: () => void;
}) => {
  const dialogRef = useDialog(!!experience, onClose);

  return (
    <AnimatePresence>
      {experience && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[60] bg-ink/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.95, x: "-50%", y: "-40%" }}
            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, x: "-50%", y: "-40%" }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-[60] w-[92%] max-h-[90vh] overflow-y-auto overscroll-contain max-w-3xl focus:outline-none"
            role="dialog"
            aria-modal="true"
            aria-label={`${experience.role} at ${experience.company} — full report`}
          >
            <div className="relative border-2 border-ink bg-paper-bright p-6 shadow-2xl sm:p-8">
              {/* Masthead bar */}
              <div className="mb-6 flex items-center justify-between border-b-4 border-double border-ink pb-3">
                <span className="font-editorial text-lg italic">Field Report</span>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="border border-ink/40 p-1.5 text-ink transition-colors hover:border-oxblood hover:text-oxblood"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mb-6">
                <h3 className="font-display text-2xl font-black uppercase leading-[0.95] tracking-[-0.015em] sm:text-3xl">
                  {experience.role}
                </h3>
                <div className="mt-1 font-editorial text-lg italic text-oxblood">
                  {experience.company}
                </div>
              </div>

              <ul className="mb-6 space-y-2 border-y border-ink/30 py-5">
                {experience.highlights.map((point) => (
                  <li key={point} className="flex gap-3 font-editorial text-base leading-snug text-ink">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-shrink-0 bg-oxblood" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="font-editorial text-[15.5px] leading-relaxed text-ink prose-p:mb-4">
                <RichText content={experience.details} />
              </div>

              {experience.projectsBuilt && experience.projectsBuilt.length > 0 && (
                <div className="mt-8 border-l-2 border-oxblood/30 pl-4">
                  <span className="mb-3 block font-monopress text-xs uppercase tracking-[0.1em] text-ink-mute">
                    Platforms Built
                  </span>
                  <div className="flex flex-col gap-3">
                    {experience.projectsBuilt.map((project) => project.url ? (
                      <a
                        key={project.name}
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex w-fit items-center gap-2 border border-ink/20 bg-paper px-4 py-2 font-editorial text-[15px] italic text-oxblood transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                      >
                        {project.name}
                        <ExternalLink className="h-4 w-4 transition-transform group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
                      </a>
                    ) : (
                      <span key={project.name} className="w-fit border border-ink/20 px-4 py-2 font-editorial text-[15px] italic text-ink">
                        {project.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {experience.credential && (
                <div className="mt-8 border-l-2 border-oxblood/30 pl-4">
                  <span className="mb-3 block font-monopress text-xs uppercase tracking-[0.1em] text-ink-mute">
                    On the Record
                  </span>
                  <a
                    href={experience.credential.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 border border-ink/20 bg-paper px-4 py-2 font-editorial text-[15px] italic text-oxblood transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <Award className="h-4 w-4" />
                    {experience.credential.label}
                    <ExternalLink className="h-4 w-4 transition-transform group-hover:-translate-y-[1px] group-hover:translate-x-[1px]" />
                  </a>
                </div>
              )}

              <div className="mt-8 flex flex-wrap gap-2 pt-6 border-t border-ink/20">
                {experience.technologies.map((tech) => (
                  <PressTag key={tech}>{tech}</PressTag>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

/** Shops built for clients sit together under the jobs. */
const isClient = (e: ExperienceData) => e.role.startsWith('Freelance');
const jobs = experiences.filter((e) => !isClient(e));
const clients = experiences.filter(isClient);

const Company = ({ exp }: { exp: ExperienceData }) =>
  exp.companyUrl ? (
    <a
      href={exp.companyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 decoration-2 underline-offset-4 hover:underline"
    >
      {exp.company}
      <ExternalLink size={16} aria-hidden="true" />
    </a>
  ) : (
    <>{exp.company}</>
  );

const Experience = () => {
  const [selected, setSelected] = useState<ExperienceData | null>(null);

  const report = (exp: ExperienceData) => (
    <button type="button" onClick={() => setSelected(exp)} className={textLink}>
      Full report<span className="sr-only"> on {exp.company}</span>
      <ArrowRight size={17} aria-hidden="true" />
    </button>
  );

  return (
    <PressSection id="experience" className="bg-paper-bright">
      <SectionMasthead headline="Experience" />

      <div className="border-t-2 border-ink">
        {jobs.map((exp) => (
          <article key={exp.company} className="grid gap-x-12 gap-y-3 border-b border-ink/40 py-7 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="font-display text-2xl font-black leading-tight tracking-[-0.02em] sm:text-3xl">
                <Company exp={exp} />
              </h3>
              <p className="mt-1 font-editorial text-lg leading-snug">{exp.role}</p>
              <p className="font-editorial text-[17px] text-ink-mute">{exp.period}</p>
            </div>
            <div className="lg:col-span-7">
              <p className="max-w-[62ch] font-editorial text-[17px] leading-relaxed">{exp.description}</p>
              <div className="mt-2 flex flex-wrap gap-x-7">
                {report(exp)}
                {exp.credential && (
                  <a href={exp.credential.url} target="_blank" rel="noopener noreferrer" className={textLink}>
                    <Award size={17} aria-hidden="true" />
                    {exp.credential.label}
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      <SubHead className="mt-14">Online shops built for clients</SubHead>
      <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-3">
        {clients.map((exp) => (
          <article key={exp.company} className="flex flex-col border-t-2 border-ink pt-4">
            <h4 className="font-display text-xl font-black tracking-[-0.01em]">
              <Company exp={exp} />
            </h4>
            <p className="mt-2 flex-1 font-editorial text-[17px] leading-relaxed">{exp.description}</p>
            <div>{report(exp)}</div>
          </article>
        ))}
      </div>

      <ExperienceModal experience={selected} onClose={() => setSelected(null)} />
    </PressSection>
  );
};

export default Experience;
