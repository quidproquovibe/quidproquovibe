import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { DISCLOSURE_PANELS } from '../data/content';
import { DisclosurePanel } from '../types';

interface DisclosureModalProps {
  activeId: DisclosurePanel['id'] | null;
  onClose: () => void;
}

export const DisclosureModal: React.FC<DisclosureModalProps> = ({
  activeId,
  onClose,
}) => {
  const panel = DISCLOSURE_PANELS.find((p) => p.id === activeId) || null;

  useEffect(() => {
    if (!activeId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeId, onClose]);

  return (
    <AnimatePresence>
      {panel && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="disclosure-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-[#08191D] border border-[#29494D] shadow-2xl text-[#F5FAFA]"
          >
            <div className="px-7 py-6 border-b border-[#29494D] flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#68C9CD] mb-1">
                  QUIDPROQUO. · {panel.updated}
                </p>
                <h2
                  id="disclosure-title"
                  className="font-display text-2xl font-bold text-[#F5FAFA]"
                >
                  {panel.title}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close disclosure"
                onClick={onClose}
                className="min-w-[40px] min-h-[40px] rounded-lg border border-[#29494D] flex items-center justify-center text-[#9DBABC] hover:text-[#F5FAFA] hover:border-[#68C9CD] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-7 overflow-y-auto space-y-6">
              {panel.sections.map((section) => (
                <div key={section.heading}>
                  <h3 className="font-display text-base font-bold text-[#F5FAFA] mb-2">
                    {section.heading}
                  </h3>
                  <p className="text-sm text-[#9DBABC] leading-relaxed">{section.body}</p>
                </div>
              ))}
            </div>

            <div className="px-7 py-4 border-t border-[#29494D] flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#102B30] border border-[#29494D] text-sm font-medium text-[#F5FAFA] hover:border-[#68C9CD] transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
