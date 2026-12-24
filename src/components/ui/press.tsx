import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * Shared primitives for "The Press" design system.
 * Every section of the paper composes these so the whole site
 * reads as one continuous broadsheet.
 */

export const pressEase = [0.16, 1, 0.3, 1] as const;

export const pressReveal = {
  hidden: { y: 28, opacity: 0 },
  visible: (i: number = 0) => ({
    y: 0,
    opacity: 1,
    transition: { duration: 0.75, delay: i * 0.1, ease: pressEase },
  }),
};

/* ── Masthead choreography: the press stamping a new page down ── */
const mastheadContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
};
const ruleDraw = {
  hidden: { scaleX: 0 },
  visible: { scaleX: 1, transition: { duration: 0.7, ease: pressEase } },
};
const headlineReveal = {
  hidden: { opacity: 0, y: 24, filter: 'blur(6px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: pressEase } },
};
const standfirstReveal = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: pressEase } },
};
/* Reduced-motion stand-in: a plain, short fade — no draw, blur, or blur-focus. */
const stillReveal = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
};

interface PressSectionProps {
  id: string;
  children: ReactNode;
  className?: string;
}

/** A page of the paper: paper ground, ink type, print grain. */
export const PressSection = ({ id, children, className = '' }: PressSectionProps) => (
  <section id={id} className={`relative overflow-hidden bg-paper text-ink ${className}`}>
    <div className="noise-overlay pointer-events-none absolute inset-0 z-10 opacity-[0.05] mix-blend-multiply" />
    <div className="relative mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
      {children}
    </div>
  </section>
);

interface SectionMastheadProps {
  /** The big display headline */
  headline: string;
  /** Optional serif standfirst under the headline */
  standfirst?: string;
}

/** The section header: a double rule and a colossal headline. */
export const SectionMasthead = ({ headline, standfirst }: SectionMastheadProps) => {
  const reduceMotion = useReducedMotion();
  const rule = reduceMotion ? stillReveal : ruleDraw;
  const heading = reduceMotion ? stillReveal : headlineReveal;
  const deck = reduceMotion ? stillReveal : standfirstReveal;

  return (
    <motion.header
      variants={mastheadContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      className="mb-10 sm:mb-14"
    >
      <motion.div
        variants={rule}
        style={{ transformOrigin: 'left' }}
        className="border-t-4 border-double border-ink"
      />
      <motion.h2
        variants={heading}
        className="mt-6 font-display text-4xl font-black uppercase leading-[0.9] tracking-[-0.02em] sm:mt-8 sm:text-6xl lg:text-7xl"
      >
        {headline}
      </motion.h2>
      {standfirst ? (
        <motion.p variants={deck} className="mt-4 max-w-2xl font-editorial text-lg text-ink-mute sm:text-xl">
          {standfirst}
        </motion.p>
      ) : null}
    </motion.header>
  );
};

/** A heading inside a section. */
export const SubHead = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <h3 className={`font-display text-2xl font-black leading-tight tracking-[-0.02em] sm:text-3xl ${className}`}>
    {children}
  </h3>
);

/** A plain text link that is easy to hit. */
export const textLink =
  'inline-flex min-h-[44px] items-center gap-2 font-display text-base font-bold underline decoration-2 underline-offset-4 hover:decoration-4';

/** One choice in a row of filters. */
export const FilterButton = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`min-h-[44px] px-4 font-display text-[15px] font-bold transition-colors ${
      active ? 'bg-ink text-paper' : 'border border-ink/40 text-ink hover:border-ink'
    }`}
  >
    {children}
  </button>
);

interface PressTagProps {
  children: ReactNode;
  className?: string;
}

/** Mono bordered tag — replaces every glowing pill chip in the old design. */
export const PressTag = ({ children, className = '' }: PressTagProps) => (
  <span
    className={`inline-block border border-ink/35 px-2.5 py-1 font-monopress text-xs uppercase tracking-[0.08em] text-ink-mute ${className}`}
  >
    {children}
  </span>
);

interface PressButtonProps {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  variant?: 'solid' | 'outline';
  className?: string;
  /** For a button that shows and hides something */
  expanded?: boolean;
}

/** Ink slab / outline button in the house style. */
export const PressButton = ({
  children,
  onClick,
  href,
  variant = 'solid',
  className = '',
  expanded,
}: PressButtonProps) => {
  const base =
    'inline-flex items-center justify-center gap-2 min-h-[48px] px-5 font-display text-base font-bold transition-colors';
  const look =
    variant === 'solid'
      ? 'bg-ink text-paper hover:bg-oxblood'
      : 'border border-ink text-ink hover:bg-ink hover:text-paper';

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className={`${base} ${look} ${className}`}
      >
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} aria-expanded={expanded} className={`${base} ${look} ${className}`}>
      {children}
    </button>
  );
};
