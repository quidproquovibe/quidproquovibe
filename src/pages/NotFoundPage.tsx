import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

interface NotFoundPageProps {
  onGoHome: () => void;
  onGoApp: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onGoHome, onGoApp }) => {
  return (
    <main className="min-h-screen bg-[#08191D] text-[#F5FAFA] flex flex-col items-center justify-center px-6 py-20 text-center">
      <p className="font-mono-tabular text-sm tracking-[0.22em] text-[#68C9CD] mb-4">
        404 · PAGE NOT FOUND
      </p>
      <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight mb-5">
        Route unavailable.
      </h1>
      <p className="text-base text-[#9DBABC] max-w-md mb-10 leading-relaxed">
        The page you requested does not exist within the quidproquo. ecosystem. Return to
        the main portal or launch the Mini App directly.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={onGoHome}
          className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Website</span>
        </button>
        <button
          type="button"
          onClick={onGoApp}
          className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl border border-[#29494D] text-[#F5FAFA] font-medium text-sm hover:border-[#68C9CD] transition-colors"
        >
          <span>Launch App (/app)</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </main>
  );
};
