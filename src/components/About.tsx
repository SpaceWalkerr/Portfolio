import { PressSection, SectionMasthead, SubHead } from './ui/press';
import Skills from './Skills';
import Scoreboard from './Scoreboard';
import { education } from '../data/education';
import { withBase } from '../lib/utils';

/** Who writes the paper: the story, then education, skills and coding stats in the same section. */
const About = () => (
  <PressSection id="about">
    <SectionMasthead headline="About" />

    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <img
        loading="lazy"
        src={withBase('/profile.webp')}
        alt="Suraj Nandan"
        decoding="async"
        className="aspect-[4/5] w-48 border-2 border-ink object-cover sm:w-64 lg:col-span-4 lg:w-full"
      />
      <div className="lg:col-span-8">
        <p className="max-w-[26ch] font-display text-3xl font-black leading-[1.02] tracking-[-0.03em] sm:max-w-none sm:text-4xl xl:text-5xl">
          I'd rather make one thing correct than ten things impressive.
        </p>
        <div className="mt-6 max-w-[62ch] space-y-5 font-editorial text-lg leading-relaxed">
          <p>
            I'm a developer who likes to own a problem from end to end: the data model, the API, the interface, and all
            the small details in between. What I care about most is building software people can trust. It behaves the
            same way every time, explains itself, and fails honestly when it has to.
          </p>
          <p>
            I'm drawn to the hard parts: the rule that has to hold when two requests arrive at the same moment, the AI
            answer that has to point back to its source. When I finish something I write it up, mistakes included,
            because explaining a system clearly is the best test of whether I really understand it.
          </p>
        </div>

        <div id="education" className="mt-12 scroll-mt-28">
          <SubHead>Education</SubHead>
          <ul className="mt-4 border-t-2 border-ink">
            {education.map((e) => (
              <li key={e.degree} className="grid gap-x-6 border-b border-ink/30 py-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                  <h4 className="font-display text-lg font-bold leading-snug">{e.degree}</h4>
                  <p className="mt-0.5 font-editorial text-[17px] leading-snug text-ink-mute">{e.institution}</p>
                </div>
                <p className="font-editorial text-[17px] sm:text-right">
                  <span className="block font-semibold">{e.cgpa}</span>
                  <span className="block text-ink-mute">{e.period}</span>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>

    <Skills />
    <Scoreboard />
  </PressSection>
);

export default About;
