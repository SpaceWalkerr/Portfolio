import { ExternalLink, Search, X } from 'lucide-react';
import { useState } from 'react';
import { PressSection, SectionMasthead, PressButton, SubHead, FilterButton } from './ui/press';
import { CertificateCard, type Certificate } from './ui/certificate-card';
import { CertificateModal } from './ui/certificate-modal';
import { withBase } from '../lib/utils';
import { certifications, certificationCategories } from '../data/certifications';

const featured = certifications.filter((c) => c.featured);
const categories = certificationCategories.filter((c) => c !== 'Featured');

/** The ten that matter most, then the whole archive (search and filter) one click away. */
const Certifications = () => {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Certificate | null>(null);

  const q = query.trim().toLowerCase();
  const found = certifications.filter(
    (c) =>
      (filter === 'All' || c.category === filter) &&
      [c.title, c.platform, c.category, c.year, c.score ?? ''].some((f) => f.toLowerCase().includes(q))
  );

  return (
    <PressSection id="certifications" className="bg-paper-bright">
      <SectionMasthead headline="Awards &amp; certificates" />

      <ul className="grid gap-x-12 border-t-2 border-ink md:grid-cols-2">
        {featured.map((c) => {
          const Row = (c.url ? 'a' : 'div') as 'a';
          return (
            <li key={c.title} className="border-b border-ink/30">
              <Row
                {...(c.url ? { href: withBase(c.url), target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="group flex items-start justify-between gap-4 py-4"
              >
                <span>
                  <span className={`block font-display text-lg font-bold leading-snug decoration-2 underline-offset-4 ${c.url ? 'group-hover:underline' : ''}`}>
                    {c.title}
                  </span>
                  <span className="mt-0.5 block font-editorial text-[17px] leading-snug text-ink-mute">
                    {[c.score, c.platform, c.year].filter(Boolean).join(', ')}
                  </span>
                </span>
                {c.url && <ExternalLink size={17} aria-hidden="true" className="mt-1 shrink-0" />}
              </Row>
            </li>
          );
        })}
      </ul>

      <div className="mt-8">
        <PressButton variant="outline" onClick={() => setOpen(!open)} expanded={open}>
          {open ? 'Hide the full list' : `See all ${certifications.length}`}
        </PressButton>
      </div>

      {open && (
        <div className="mt-10">
          <div className="mb-4 flex items-center gap-3 border border-ink/50 bg-paper px-4 focus-within:border-ink">
            <Search size={17} aria-hidden="true" className="shrink-0 text-ink-mute" />
            <label htmlFor="cert-search" className="sr-only">
              Search certificates
            </label>
            <input
              id="cert-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search, e.g. Java, NPTEL, hackathon"
              className="w-full bg-transparent py-3 font-editorial text-[17px] text-ink placeholder:text-ink-faint focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="flex h-11 w-11 shrink-0 items-center justify-center text-ink-mute hover:text-ink"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter certificates">
            {categories.map((c) => (
              <FilterButton key={c} active={filter === c} onClick={() => setFilter(c)}>
                {c}
              </FilterButton>
            ))}
          </div>

          <div aria-live="polite">
            <SubHead className="mb-4">
              {found.length === 0 ? 'Nothing matches that' : `${found.length} ${found.length === 1 ? 'certificate' : 'certificates'}`}
            </SubHead>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {found.map((c, i) => (
              <CertificateCard key={c.title} certificate={c} index={i} onSelect={setSelected} />
            ))}
          </div>
        </div>
      )}

      <CertificateModal
        certificate={selected}
        certificates={found.filter((c) => c.url)}
        onClose={() => setSelected(null)}
        onNavigate={setSelected}
      />
    </PressSection>
  );
};

export default Certifications;
