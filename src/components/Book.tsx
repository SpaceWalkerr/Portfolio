import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PressSection, SectionMasthead, textLink } from './ui/press';
import { books, type Book as BookData } from '../data/book';
import { withBase } from '../lib/utils';

/**
 * The author's books, side by side. Each book's own page holds the rest: the full back cover,
 * the printed wrap, the editions and the questions.
 */
const BookCard = ({ b }: { b: BookData }) => {
  const store = b.buyUrl ?? (b.published ? `https://www.amazon.in/s?k=${encodeURIComponent(`${b.title} ${b.author}`)}&i=stripbooks` : null);
  return (
    <article className="grid content-start gap-6 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-8">
      <Link to={b.path} aria-hidden="true" tabIndex={-1} className="block w-44 sm:w-full">
        <img
          loading="lazy"
          src={withBase(b.cover)}
          alt=""
          width={1000}
          height={1600}
          decoding="async"
          className="block h-auto w-full border border-ink"
        />
      </Link>
      <div>
        <h3 className="font-display text-3xl font-black leading-[0.95] tracking-[-0.03em] sm:text-4xl">
          <Link to={b.path} className="decoration-[0.06em] underline-offset-[0.12em] hover:underline">
            {b.title}
          </Link>
        </h3>
        <p className="mt-2 font-editorial text-[17px] text-ink-mute">{b.genre}</p>
        <p className="mt-5 font-editorial text-2xl italic leading-snug">“{b.tagline}”</p>
        <p className="mt-4 font-editorial text-[17px] leading-relaxed">{b.blurb[b.blurb.length - 1]}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          {store ? (
            <a
              href={store}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 bg-ink px-5 font-display text-base font-bold text-paper transition-colors hover:bg-oxblood"
            >
              Buy on Amazon<span className="sr-only">: {b.title}</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          ) : (
            <span className="font-display text-base font-bold">Coming soon</span>
          )}
          <Link to={b.path} className={textLink}>
            About the book<span className="sr-only"> {b.title}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
};

const Book = () => (
  <PressSection id="book">
    <SectionMasthead
      headline="Books"
      standfirst="A horror thriller that began as a dream, and a guide to taking your attention back."
    />
    <div className="grid gap-x-14 gap-y-14 lg:grid-cols-2">
      {books.map((b) => (
        <BookCard key={b.slug} b={b} />
      ))}
    </div>
  </PressSection>
);

export default Book;
