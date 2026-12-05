import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const IntroLoader: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(!reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => setVisible(false)}
          aria-hidden="true"
          className="fixed inset-0 z-[100] bg-[#08191D] flex flex-col items-center justify-center px-6 cursor-pointer"
        >
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="text-center"
          >
            <div className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F5FAFA]">
              quidproquo<span className="text-[#68C9CD]">.</span>
            </div>
            <p className="text-xs tracking-[0.22em] uppercase text-[#9DBABC] mt-2">
              Trade. Earn. Lead.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
