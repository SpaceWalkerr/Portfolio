import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { SubHead, pressReveal, textLink } from './ui/press';
import useCountUp from '../hooks/useCountUp';
import { useInViewOnce } from '../hooks/useInViewOnce';
import snapshot from '../data/github-snapshot.json';

/**
 * The Scoreboard — live coding stats: LeetCode (via /api/leetcode), the GitHub
 * contribution calendar (via /api/contributions). Part of the About section.
 * Everything loads when the section nears the viewport; the build-time
 * snapshot stands in whenever a source is unavailable.
 */

const GITHUB_USERNAME = 'SpaceWalkerr';
const LEETCODE_URL = 'https://leetcode.com/u/SurajNandan/';

type LeetCode = typeof snapshot.leetcode;
interface Day {
  date: string;
  level: number;
  count: number;
}
interface Contributions {
  total: number;
  streak: number;
  days: Day[];
}

const fetchJson = async <T,>(url: string): Promise<T | null> => {
  try {
    const res = await fetch(url);
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
};

/* ── LeetCode ledger ──────────────────────────────────────────────── */

const LeetCodeCard = ({ data, live }: { data: LeetCode; live: boolean }) => {
  const solved = useCountUp(data.solved.all, 1800);
  const rows = [
    { label: 'Easy', solved: data.solved.easy, of: data.available.easy },
    { label: 'Medium', solved: data.solved.medium, of: data.available.medium },
    { label: 'Hard', solved: data.solved.hard, of: data.available.hard },
  ];

  return (
    <div className="border-2 border-ink p-5 sm:p-6">
      <div className="flex items-baseline justify-between border-b border-ink pb-2.5 font-monopress text-xs uppercase tracking-[0.08em] text-ink-mute">
        <span>LeetCode</span>
        <span className={live ? 'text-oxblood' : ''}>{live ? '● Live' : 'Snapshot'}</span>
      </div>

      <div ref={solved.ref} className="mt-5 flex items-end gap-3">
        <span className="font-display text-6xl font-black leading-none tracking-[-0.03em] sm:text-7xl">
          {solved.count}
        </span>
        <span className="pb-1.5 font-editorial text-[15px] italic leading-tight text-ink-mute">
          problems
          <br />
          solved
        </span>
      </div>

      <dl className="mt-6 space-y-3">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex items-baseline justify-between">
              <dt className="font-monopress text-xs uppercase tracking-[0.08em] text-ink">{r.label}</dt>
              <dd className="font-monopress text-xs text-ink-mute">
                <span className="text-ink">{r.solved}</span> / {r.of.toLocaleString()}
              </dd>
            </div>
            <div className="mt-1.5 h-[5px] w-full bg-ink/10">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${Math.min(100, (r.solved / Math.max(1, r.of)) * 100)}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className={`h-full ${r.label === 'Hard' ? 'bg-oxblood' : 'bg-ink'}`}
              />
            </div>
          </div>
        ))}
      </dl>

      {data.contest && (
        <p className="mt-5 border-t border-ink/20 pt-3 font-editorial text-[15px] italic text-ink-mute">
          Contest rating <span className="not-italic text-ink">{data.contest.rating}</span> across{' '}
          {data.contest.attended} rated contests.
        </p>
      )}

      <a
        href={LEETCODE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`${textLink} mt-2`}
      >
        Profile on LeetCode <ExternalLink size={12} />
      </a>
    </div>
  );
};

/* ── Contribution calendar ────────────────────────────────────────── */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CELL = 11;
const GAP = 3;
// Ink density per level, like a halftone press running heavier
const LEVEL_OPACITY = [0.08, 0.3, 0.5, 0.72, 1];

const ContributionCalendar = ({ data }: { data: Contributions }) => {
  const weeks = useMemo(() => {
    const cols: (Day | null)[][] = [];
    let col: (Day | null)[] = [];
    data.days.forEach((d, i) => {
      const dow = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      if (i === 0) col = Array(dow).fill(null);
      col.push(d);
      if (dow === 6) {
        cols.push(col);
        col = [];
      }
    });
    if (col.length) cols.push(col);
    return cols;
  }, [data.days]);

  const monthLabels = weeks
    .map((w, i) => {
      const first = w.find(Boolean);
      if (!first) return null;
      const day = Number(first.date.slice(8, 10));
      return day <= 7 ? { i, label: MONTHS[Number(first.date.slice(5, 7)) - 1] } : null;
    })
    .filter(Boolean) as { i: number; label: string }[];

  const width = weeks.length * (CELL + GAP);
  const height = 7 * (CELL + GAP) + 16;
  const busiest = data.days.reduce((best, d) => (d.count > best.count ? d : best), data.days[0]);

  return (
    <div className="border-2 border-ink p-5 sm:p-6">
      <div className="flex items-baseline justify-between border-b border-ink pb-2.5 font-monopress text-xs uppercase tracking-[0.08em] text-ink-mute">
        <span>GitHub</span>
        <span className="text-oxblood">● Live</span>
      </div>

      <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-3">
        <div className="flex items-end gap-3">
          <span className="font-display text-5xl font-black leading-none tracking-[-0.03em] sm:text-6xl">
            {data.total.toLocaleString()}
          </span>
          <span className="pb-1 font-editorial text-[15px] italic leading-tight text-ink-mute">
            contributions
            <br />
            in the last year
          </span>
        </div>
        {data.streak > 1 && (
          <span className="pb-1.5 font-monopress text-xs uppercase tracking-[0.08em] text-ink">
            {data.streak}-day streak
          </span>
        )}
      </div>

      {/* Scrolls on small screens; starts at the most recent week */}
      <div
        className="mt-5 overflow-x-auto pb-1"
        ref={(el) => {
          if (el) el.scrollLeft = el.scrollWidth;
        }}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${data.total} GitHub contributions in the last year`}
          className="block"
        >
          {monthLabels.map((m) => (
            <text
              key={`${m.label}-${m.i}`}
              x={m.i * (CELL + GAP)}
              y={9}
              className="fill-ink-mute font-monopress"
              style={{ fontSize: 11 }}
            >
              {m.label.toUpperCase()}
            </text>
          ))}
          {weeks.map((week, x) =>
            week.map((day, y) =>
              day ? (
                <rect
                  key={day.date}
                  x={x * (CELL + GAP)}
                  y={16 + y * (CELL + GAP)}
                  width={CELL}
                  height={CELL}
                  className="fill-ink"
                  fillOpacity={LEVEL_OPACITY[day.level] ?? 0.08}
                >
                  <title>
                    {day.count === 0 ? 'No' : day.count} contribution{day.count === 1 ? '' : 's'} on {day.date}
                  </title>
                </rect>
              ) : null
            )
          )}
        </svg>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 font-monopress text-xs uppercase tracking-[0.08em] text-ink-mute">
        <span>
          Busiest day: {busiest.count} on {busiest.date}
        </span>
        <span className="flex items-center gap-1.5">
          Less
          {LEVEL_OPACITY.map((o) => (
            <span key={o} className="inline-block h-[9px] w-[9px] bg-ink" style={{ opacity: o }} />
          ))}
          More
        </span>
      </div>

      <a
        href={`https://github.com/${GITHUB_USERNAME}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`${textLink} mt-2`}
      >
        Profile on GitHub <ExternalLink size={12} />
      </a>
    </div>
  );
};

/* ── Section ──────────────────────────────────────────────────────── */

const Scoreboard = () => {
  const section = useInViewOnce<HTMLDivElement>('400px');
  const [leetcode, setLeetcode] = useState<LeetCode>(snapshot.leetcode);
  const [leetcodeLive, setLeetcodeLive] = useState(false);
  const [calendar, setCalendar] = useState<Contributions | null>(null);
  const reposCount = useCountUp(snapshot.user.public_repos, 1600);

  useEffect(() => {
    if (!section.inView) return;
    let cancelled = false;
    fetchJson<LeetCode>('/api/leetcode').then((d) => {
      if (!cancelled && d?.solved) {
        setLeetcode(d);
        setLeetcodeLive(true);
      }
    });
    fetchJson<Contributions>('/api/contributions').then((d) => {
      if (!cancelled && d?.days?.length) setCalendar(d);
    });
    return () => {
      cancelled = true;
    };
  }, [section.inView]);

  return (
    <div id="github" className="mt-16 scroll-mt-28">
      <div ref={section.ref}>
        <SubHead>Coding stats</SubHead>

        <motion.div
          variants={pressReveal}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]"
        >
          <LeetCodeCard data={leetcode} live={leetcodeLive} />
          {calendar ? (
            <ContributionCalendar data={calendar} />
          ) : (
            <div className="flex min-h-[419px] flex-col justify-between border-2 border-ink p-5 sm:min-h-[377px] sm:p-6">
              <span className="border-b border-ink pb-2.5 font-monopress text-xs uppercase tracking-[0.08em] text-ink-mute">
                GitHub
              </span>
              <div ref={reposCount.ref}>
                <span className="font-display text-6xl font-black leading-none tracking-[-0.03em]">
                  {reposCount.count}
                </span>
                <span className="ml-3 font-editorial text-[15px] italic text-ink-mute">public repositories</span>
              </div>
              <a
                href={`https://github.com/${GITHUB_USERNAME}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-monopress text-xs uppercase tracking-[0.08em] text-oxblood"
              >
                github.com/{GITHUB_USERNAME} <ExternalLink size={12} />
              </a>
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
};

export default Scoreboard;
