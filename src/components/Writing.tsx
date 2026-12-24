import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PressSection, SectionMasthead, SubHead, textLink } from './ui/press';
import { useInViewOnce } from '../hooks/useInViewOnce';
import { PROFILES, DEVTO_USERNAME } from '../data/site';
import { posts } from '../data/posts';
import mediumSnapshot from '../data/medium.json';
import devSnapshot from '../data/devto.json';

/**
 * Everything written, in one place: the newest essay across the page, then one list each for
 * Medium, DEV and this site. The three lists keep the ids of the sections they replaced
 * (#medium, #dev, #blog), so old links still land in the right spot.
 *
 * DEV refreshes from its API once the section is near. Medium blocks browser requests to its feed,
 * so its list is the build-time snapshot (scripts/fetch-medium.mjs).
 */

interface Entry {
  key: string;
  title: string;
  date: string;
  href?: string;
  to?: string;
}

interface ApiArticle {
  id: number;
  title: string;
  url: string;
  published_at: string;
}

const SHOWN = 4;
const essays = mediumSnapshot.stories;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

/** Medium's CDN serves any width. */
const sized = (url: string, w: number) => url.replace(/\/max\/\d+\//, `/max/${w}/`);

const Row = ({ e }: { e: Entry }) => {
  const body = (
    <>
      <span className="block font-editorial text-lg leading-snug decoration-1 underline-offset-4 group-hover:underline">
        {e.title}
      </span>
      <time dateTime={e.date} className="mt-1 block font-editorial text-base text-ink-mute">
        {formatDate(e.date)}
      </time>
    </>
  );
  return (
    <li className="border-b border-ink/30">
      {e.to ? (
        <Link to={e.to} className="group block py-3.5">
          {body}
        </Link>
      ) : (
        <a href={e.href} target="_blank" rel="noopener noreferrer" className="group block py-3.5">
          {body}
        </a>
      )}
    </li>
  );
};

const Column = ({
  id,
  title,
  note,
  entries,
  children,
}: {
  id: string;
  title: string;
  note: string;
  entries: Entry[];
  children: ReactNode;
}) => (
  <div id={id} className="scroll-mt-28">
    <SubHead>{title}</SubHead>
    <p className="mt-2 font-editorial text-[17px] leading-snug text-ink-mute lg:min-h-[4.2em]">{note}</p>
    <ul className="mt-4 border-t-2 border-ink">
      {entries.map((e) => (
        <Row key={e.key} e={e} />
      ))}
    </ul>
    {children}
  </div>
);

const sitePosts: Entry[] = [...posts]
  .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
  .map((p) => ({ key: p.slug, title: p.title, date: p.date, to: `/blog/${p.slug}` }));

const Writing = () => {
  const [lead, ...restEssays] = essays;
  const { ref, inView } = useInViewOnce<HTMLDivElement>('300px');
  const [dev, setDev] = useState<Entry[]>(() =>
    devSnapshot.articles.map((a) => ({ key: String(a.id), title: a.title, date: a.date, href: a.url }))
  );

  useEffect(() => {
    if (!inView) return;
    const controller = new AbortController();
    fetch(`https://dev.to/api/articles?username=${DEVTO_USERNAME}&per_page=100`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ApiArticle[]>) : null))
      .then((list) => {
        if (!Array.isArray(list) || !list.length) return;
        setDev(
          list
            .map((a) => ({ key: String(a.id), title: a.title, date: a.published_at, href: a.url }))
            .sort((a, b) => b.date.localeCompare(a.date))
        );
      })
      .catch(() => {
        /* offline or blocked — the snapshot stays on screen */
      });
    return () => controller.abort();
  }, [inView]);

  return (
    <PressSection id="writing" className="bg-paper-bright">
      <SectionMasthead headline="Writing" />

      <div ref={ref}>
        {lead && (
          <a
            href={lead.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid items-center gap-6 lg:grid-cols-12 lg:gap-12"
          >
            {lead.cover && (
              <img
                loading="lazy"
                src={sized(lead.cover, 1100)}
                alt=""
                width={1100}
                height={619}
                decoding="async"
                className="block aspect-[16/9] h-auto w-full border-2 border-ink object-cover lg:col-span-7"
              />
            )}
            <div className="lg:col-span-5">
              <h3 className="font-display text-3xl font-black leading-[1.02] tracking-[-0.03em] decoration-[0.06em] underline-offset-[0.12em] group-hover:underline sm:text-4xl xl:text-5xl">
                {lead.title}
              </h3>
              {lead.excerpt && <p className="mt-4 font-editorial text-lg leading-relaxed">{lead.excerpt}</p>}
              <p className="mt-3 font-editorial text-[17px] text-ink-mute">
                Newest essay, <time dateTime={lead.date}>{formatDate(lead.date)}</time>
              </p>
            </div>
          </a>
        )}

        <div className="mt-14 grid gap-x-10 gap-y-14 lg:grid-cols-3">
          <Column
            id="medium"
            title="Essays"
            note="On phones and focus, growing up in a small town, and building software as a student."
            entries={restEssays.slice(0, SHOWN).map((s) => ({ key: s.id, title: s.title, date: s.date, href: s.url }))}
          >
            <a href={PROFILES.medium} target="_blank" rel="noopener noreferrer" className={`${textLink} mt-3`}>
              All essays on Medium <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </Column>

          <Column
            id="dev"
            title="DEV"
            note="Notes on learning to build, and a tech news series written with AI and labelled as such."
            entries={dev.slice(0, SHOWN)}
          >
            <a href={PROFILES.devto} target="_blank" rel="noopener noreferrer" className={`${textLink} mt-3`}>
              All {dev.length} articles on DEV <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </Column>

          <Column
            id="blog"
            title="On this site"
            note="How the projects were built, and why I wrote the book."
            entries={sitePosts.slice(0, SHOWN)}
          >
            {/* A native disclosure, so every article stays linked in the saved HTML */}
            <details className="group/more">
              <summary className={`${textLink} mt-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                {sitePosts.length - SHOWN} older articles
                <ChevronDown size={17} aria-hidden="true" className="transition-transform group-open/more:rotate-180" />
              </summary>
              <ul className="border-t border-ink/30">
                {sitePosts.slice(SHOWN).map((e) => (
                  <Row key={e.key} e={e} />
                ))}
              </ul>
            </details>
          </Column>
        </div>
      </div>
    </PressSection>
  );
};

export default Writing;
