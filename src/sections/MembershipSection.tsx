import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Info } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MembershipSectionProps {
  onRegisterInterest: () => void;
}

const INCLUDED_ITEMS = [
  '$5,000 simulated prop trading evaluation',
  'Weekly one-hour group support',
  'Telegram community access',
  'Structured trading education',
  'Member dashboard access',
  'No mandatory renewals',
  'No free replacement accounts',
];

export const MembershipSection: React.FC<MembershipSectionProps> = ({
  onRegisterInterest,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <section
      id="membership"
      className="py-24 sm:py-32 bg-[#F5FAFA] text-[#08191D] border-y border-[#BDE9E7]"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Explanatory Editorial */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#102B30] mb-4">
            MEMBERSHIP PACKAGE
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#08191D] mb-6">
            One transparent entry point.
          </h2>
          <p className="text-base sm:text-lg text-[#102B30]/80 leading-relaxed mb-8">
            Begin with a single one-time starter package built around skill development,
            weekly group guidance, and a $5,000 simulated evaluation environment.
          </p>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white border border-[#08191D]/10">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-[#102B30] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#08191D] mb-1">
                    Simulated Evaluation Clarification
                  </h3>
                  <p className="text-sm text-[#102B30]/80 leading-relaxed">
                    The $5,000 evaluation balance operates strictly in a simulated trading
                    environment. It is not deposited customer capital and cannot be withdrawn
                    as principal.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-[#08191D]/10">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-[#102B30] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#08191D] mb-1">
                    Separate Free Affiliate Registration
                  </h3>
                  <p className="text-sm text-[#102B30]/80 leading-relaxed">
                    Affiliate registration remains completely free and separate from paid
                    membership. No purchase is ever required to participate as a retail
                    partner.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Pricing Card */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="rounded-3xl p-8 sm:p-10 bg-[#08191D] text-[#F5FAFA] border border-[#29494D] shadow-xl">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-8 border-b border-[#29494D]">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#68C9CD] mb-2">
                  STARTER ACCESS
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F5FAFA]">
                  {SITE_CONFIG.pricing.packageName}
                </h3>
              </div>

              <div className="text-left sm:text-right">
                <div className="font-mono-tabular text-4xl sm:text-5xl font-bold text-[#68C9CD]">
                  ${SITE_CONFIG.pricing.priceUsd}
                  <span className="text-base font-medium text-[#9DBABC] ml-1.5">USD</span>
                </div>
                <p className="text-xs text-[#9DBABC] mt-1">
                  One-time purchase · USDC (Arbitrum One / ARB20)
                </p>
              </div>
            </div>

            <ul className="py-8 space-y-3.5">
              {INCLUDED_ITEMS.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm sm:text-base text-[#F5FAFA]">
                  <Check className="w-4 h-4 text-[#68C9CD] shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={onRegisterInterest}
              className="w-full min-h-[50px] px-6 py-4 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-base inline-flex items-center justify-center gap-2 hover:bg-[#BDE9E7] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BDE9E7]"
            >
              <span>Register Interest</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
