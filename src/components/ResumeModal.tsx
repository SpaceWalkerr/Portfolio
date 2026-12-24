import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, ExternalLink } from 'lucide-react';
import { withBase } from '../lib/utils';
import { useDialog } from '../hooks/useDialog';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const resumes = [
  {
    title: 'Résumé',
    description: 'One page: experience, projects, skills and education.',
    href: '/Suraj_Resume.pdf',
    badge: 'PDF',
  },
];

export const ResumeModal = ({ isOpen, onClose }: ResumeModalProps) => {
  const dialogRef = useDialog(isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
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
            // Centred here, not with translate classes: the animation's own transform would replace them
            initial={{ opacity: 0, scale: 0.95, x: '-50%', y: '-42%' }}
            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
            exit={{ opacity: 0, scale: 0.95, x: '-50%', y: '-42%' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-1/2 top-1/2 z-[60] w-[92%] max-w-2xl"
            role="dialog"
            aria-modal="true"
            aria-label="View résumé"
          >
            <div className="relative border-2 border-ink bg-paper-bright p-6 shadow-2xl sm:p-8">
              {/* Masthead bar */}
              <div className="mb-6 flex items-center justify-between border-b-4 border-double border-ink pb-3">
                <span className="font-editorial text-lg italic">The Résumé</span>
                <button
                  onClick={onClose}
                  aria-label="Close"
                  className="border border-ink/40 p-1.5 text-ink transition-colors hover:border-oxblood hover:text-oxblood"
                >
                  <X size={16} />
                </button>
              </div>

              <p className="mb-6 font-editorial text-sm italic text-ink-mute">
                It opens in a new tab.
              </p>

              <div className="grid grid-cols-1 gap-4">
                {resumes.map((r) => (
                  <a
                    key={r.title}
                    href={withBase(r.href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col border border-ink/40 p-5 transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <FileText size={22} />
                      <span className="border border-current px-2.5 py-1 font-monopress text-xs uppercase tracking-[0.1em]">
                        {r.badge}
                      </span>
                    </div>
                    <h4 className="mb-2 font-display text-base font-bold uppercase tracking-[-0.01em]">
                      {r.title}
                    </h4>
                    <p className="mb-4 flex-grow font-editorial text-[15px] leading-snug text-ink-mute group-hover:text-paper/75">
                      {r.description}
                    </p>
                    <span className="inline-flex items-center gap-1.5 font-monopress text-xs uppercase tracking-[0.08em]">
                      View PDF
                      <ExternalLink size={13} />
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
