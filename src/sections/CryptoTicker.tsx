import React from 'react';
import { CRYPTO_ASSETS } from '../data/content';

const AssetMark: React.FC<{ symbol: string }> = ({ symbol }) => {
  return (
    <span
      aria-hidden="true"
      className="w-7 h-7 rounded-full border border-[#29494D] bg-[#08191D] flex items-center justify-center font-mono-tabular text-[10px] font-semibold text-[#68C9CD] shrink-0"
    >
      {symbol.slice(0, 3)}
    </span>
  );
};

export const CryptoTicker: React.FC = () => {
  const repeated = [...CRYPTO_ASSETS, ...CRYPTO_ASSETS];

  return (
    <section
      aria-label="Tracked digital asset symbols"
      className="relative border-y border-[#29494D] bg-[#102B30]/55 overflow-hidden py-4"
    >
      <div className="flex w-max animate-ticker">
        {repeated.map((asset, index) => (
          <div
            key={`${asset.symbol}-${index}`}
            className="flex items-center gap-3 px-7 border-r border-[#29494D]/60 shrink-0"
          >
            <AssetMark symbol={asset.symbol} />
            <span className="font-mono-tabular text-sm font-semibold text-[#F5FAFA] tracking-wide">
              {asset.symbol}
            </span>
            <span className="text-xs text-[#9DBABC]">{asset.name}</span>
            <span className="text-xs text-[#29494D]" aria-hidden="true">
              /
            </span>
            <span className="text-xs text-[#9DBABC]/80">{asset.category}</span>
          </div>
        ))}
      </div>
    </section>
  );
};
