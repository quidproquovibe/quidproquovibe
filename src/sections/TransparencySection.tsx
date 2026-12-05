import React from 'react';
import { TRANSPARENCY_ITEMS } from '../data/content';

export const TransparencySection: React.FC = () => {
  return (
    <section className="py-24 sm:py-32 bg-[#F5FAFA] text-[#08191D] border-b border-[#BDE9E7]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#102B30] mb-4">
            TRANSPARENCY &amp; DISCLOSURES
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#08191D] mb-5">
            Clear rules. Honest expectations.
          </h2>
          <p className="text-base sm:text-lg text-[#102B30]/80 leading-relaxed">
            Trust begins with direct clarity around what our accounts represent, how retail
            partner commissions work, and what remains pending formal authorization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRANSPARENCY_ITEMS.map((item, idx) => (
            <article
              key={item.title}
              className="rounded-2xl p-7 bg-white border border-[#08191D]/10 flex flex-col justify-between"
            >
              <div>
                <span className="font-mono-tabular text-xs font-semibold text-[#102B30]/60 block mb-3">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-xl font-bold text-[#08191D] mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-[#102B30]/80 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
