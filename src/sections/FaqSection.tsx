import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/content';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const reducedMotion = useReducedMotion();

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      className="py-24 sm:py-32 bg-[#08191D] border-b border-[#29494D]/60"
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8">
        <div className="mb-14">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
            Everything explained directly.
          </h2>
        </div>

        <div className="divide-y divide-[#29494D] border-y border-[#29494D]">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="py-2">
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className="w-full py-5 text-left flex items-center justify-between gap-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68C9CD] rounded"
                >
                  <span className="font-display text-lg sm:text-xl font-semibold text-[#F5FAFA]">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#68C9CD] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 pr-8 text-sm sm:text-base text-[#9DBABC] leading-relaxed">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
