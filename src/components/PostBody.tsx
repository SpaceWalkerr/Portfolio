/**
 * Renders a Post's plain-text body with light markdown-ish formatting.
 * Shared by the Blog modal (Blog.tsx) and the standalone /blog/:slug page.
 */
import type { ReactNode } from 'react';

const URL_PATTERN = /(https?:\/\/[^\s]+[^\s.,;:!?)])/g;

/** Turns bare https:// URLs in a line into links that open in a new tab. */
const linkify = (text: string): ReactNode =>
  text.split(URL_PATTERN).map((part, i) =>
    i % 2 === 1 ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all underline decoration-1 underline-offset-2 hover:text-ink"
      >
        {part.replace(/^https?:\/\/(www\.)?/, '')}
      </a>
    ) : (
      part
    ),
  );

const PostBody = ({ content }: { content: string }) => (
  <div className="prose-custom font-editorial text-[16px] leading-relaxed text-ink">
    {content.split('\n').map((line, i) => {
      if (line.startsWith('### ')) {
        return (
          <h3 key={i} className="mt-8 mb-3 font-display text-lg font-bold uppercase tracking-[-0.01em]">
            {line.replace('### ', '')}
          </h3>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h2 key={i} className="mt-10 mb-4 font-display text-xl font-black uppercase tracking-[-0.01em]">
            {line.replace('## ', '')}
          </h2>
        );
      }
      if (line.startsWith('- **')) {
        const match = line.match(/- \*\*(.+?)\*\*: (.+)/);
        if (match) {
          return (
            <li key={i} className="ml-5 mb-2 list-disc font-editorial text-[15px] leading-relaxed">
              <strong className="font-bold text-ink">{match[1]}:</strong>{' '}
              <span className="text-ink-mute">{linkify(match[2])}</span>
            </li>
          );
        }
      }
      if (line.startsWith('- ')) {
        return (
          <li key={i} className="ml-5 mb-1.5 list-disc font-editorial text-[15px] leading-relaxed text-ink-mute">
            {linkify(line.replace('- ', ''))}
          </li>
        );
      }
      if (line.match(/^\d+\./)) {
        return (
          <li key={i} className="ml-5 mb-1.5 list-decimal font-editorial text-[15px] leading-relaxed text-ink-mute">
            {line.replace(/^\d+\.\s*/, '')}
          </li>
        );
      }
      if (line.trim() === '') {
        return <div key={i} className="h-4" />;
      }
      return (
        <p key={i} className="mb-4 font-editorial text-[15px] leading-relaxed text-ink last:mb-0">
          {linkify(line)}
        </p>
      );
    })}
  </div>
);

export default PostBody;
