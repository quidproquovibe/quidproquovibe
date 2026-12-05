import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useReducedMotion } from '../hooks/useReducedMotion';

export const CommissionCalculatorSection: React.FC = () => {
  const [salesCount, setSalesCount] = useState<number>(15);
  const [displayCommission, setDisplayCommission] = useState<number>(
    15 * SITE_CONFIG.pricing.directCommissionUsd
  );
  const reducedMotion = useReducedMotion();
  const animRef = useRef<number>(0);
  const currentValRef = useRef<number>(15 * SITE_CONFIG.pricing.directCommissionUsd);

  const targetCommission = salesCount * SITE_CONFIG.pricing.directCommissionUsd;

  useEffect(() => {
    if (reducedMotion) {
      currentValRef.current = targetCommission;
      setDisplayCommission(targetCommission);
      return;
    }

    const startVal = currentValRef.current;
    const diff = targetCommission - startVal;
    const duration = 220;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(startVal + diff * eased);
      currentValRef.current = next;
      setDisplayCommission(next);
      if (t < 1) {
        animRef.current = requestAnimationFrame(step);
      }
    };

    cancelAnimationFrame(animRef.current);
    animRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animRef.current);
  }, [targetCommission, reducedMotion]);

  return (
    <section className="py-24 sm:py-28 bg-[#08191D] border-b border-[#29494D]/60">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="rounded-3xl p-8 sm:p-12 bg-[#102B30]/75 border border-[#29494D]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#29494D]">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-2">
                DIRECT RETAIL COMMISSION CALCULATOR
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F5FAFA]">
                Calculate direct retail commissions
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSalesCount(0)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-[#29494D] bg-[#08191D] text-xs font-medium text-[#BDE9E7] hover:border-[#68C9CD] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center py-8">
            {/* Slider Column */}
            <div className="lg:col-span-7">
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <label
                  htmlFor="retail-sales-slider"
                  className="text-sm sm:text-base font-medium text-[#F5FAFA]"
                >
                  Eligible personal retail sales
                </label>
                <span className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#68C9CD]">
                  {salesCount}
                </span>
              </div>

              <input
                id="retail-sales-slider"
                type="range"
                min={0}
                max={100}
                step={1}
                value={salesCount}
                onChange={(e) => setSalesCount(Number(e.target.value))}
                className="w-full aqua-slider"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={salesCount}
              />

              <div className="flex justify-between text-xs font-mono-tabular text-[#9DBABC] mt-2">
                <span>0 sales</span>
                <span>25</span>
                <span>50</span>
                <span>75</span>
                <span>100 sales</span>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4 pt-6 border-t border-[#29494D]/70">
                <div>
                  <p className="text-xs text-[#9DBABC] mb-1">Direct commission per sale</p>
                  <p className="font-mono-tabular text-lg font-semibold text-[#F5FAFA]">
                    ${SITE_CONFIG.pricing.directCommissionUsd} USD
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#9DBABC] mb-1">Formula</p>
                  <p className="font-mono-tabular text-sm sm:text-base font-medium text-[#BDE9E7]">
                    {salesCount} × ${SITE_CONFIG.pricing.directCommissionUsd}
                  </p>
                </div>
              </div>
            </div>

            {/* Result Output Column */}
            <div className="lg:col-span-5 rounded-2xl p-7 bg-[#08191D] border border-[#29494D]">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9DBABC] mb-3">
                GROSS DIRECT COMMISSION
              </p>
              <div className="font-mono-tabular text-4xl sm:text-5xl font-bold text-[#68C9CD] tracking-tight mb-3">
                ${displayCommission.toLocaleString('en-US')}
                <span className="text-base font-medium text-[#9DBABC] ml-2">USD</span>
              </div>
              <p className="text-xs text-[#9DBABC] leading-relaxed">
                Calculated exclusively from eligible personal retail sales of the $50
                quidproquo. Starter package at the 20% direct commission rate.
              </p>
            </div>
          </div>

          <p className="pt-6 border-t border-[#29494D]/80 text-xs text-[#9DBABC] leading-relaxed">
            Disclosure: This calculation is not an earnings forecast or income guarantee.
            Actual commissions are subject to approved partner terms, verified completed
            transactions, refunds, chargebacks, and applicable expenses. Indirect multilevel
            rates are excluded and remain inactive until formally approved.
          </p>
        </div>
      </div>
    </section>
  );
};
