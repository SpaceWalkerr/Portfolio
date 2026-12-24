import { ArrowUpRight } from 'lucide-react';
import { PressSection, SectionMasthead, textLink } from './ui/press';
import { guides } from '../data/guides';
import { PROFILES } from '../data/site';
import { withBase } from '../lib/utils';

/** Short, practical resources sold on Gumroad, on one shelf. */
const Guides = () => (
  <PressSection id="guides">
    <SectionMasthead
      headline="Guides for developers"
      standfirst="Short resources I wrote after running into the problems myself."
    />

    <ul className="grid gap-x-6 gap-y-6 sm:grid-cols-2 sm:gap-y-10 lg:grid-cols-5">
      {guides.map((g) => (
        <li key={g.slug}>
          <a
            href={g.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <img
              loading="lazy"
              src={withBase(g.image)}
              alt=""
              width={1000}
              height={563}
              decoding="async"
              className="block h-auto w-full border border-ink"
            />
            <div className="sm:mt-3">
              <h3 className="font-display text-lg font-bold leading-snug decoration-2 underline-offset-4 group-hover:underline">
                {g.title}
              </h3>
              <p className="mt-1 font-editorial text-[17px] leading-snug text-ink-mute">
                <span className="font-semibold text-ink">{g.price}</span>, {g.format}
              </p>
            </div>
          </a>
        </li>
      ))}
    </ul>

    <a href={PROFILES.gumroad} target="_blank" rel="noopener noreferrer" className={`${textLink} mt-8`}>
      See the shop on Gumroad <ArrowUpRight size={17} aria-hidden="true" />
    </a>
  </PressSection>
);

export default Guides;
