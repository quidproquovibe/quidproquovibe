import React from 'react';
import { ArrowUpRight, Globe, Send, Share2 } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';

const TELEGRAM_TOPICS = [
  'Official announcements',
  'Business updates',
  'Community education',
  'Weekly support',
  'Partner program information',
];

const FACEBOOK_TOPICS = [
  'Crypto news',
  'Market updates',
  'Economic events',
  'Market education',
];

export const SocialEcosystemSection: React.FC = () => {
  const hasFacebook = Boolean(SITE_CONFIG.social.facebookUrl);

  return (
    <section className="py-24 sm:py-28 bg-[#08191D] border-b border-[#29494D]/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
            CONNECTED CHANNELS
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
            Official public platforms.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Website */}
          <article className="rounded-2xl p-8 bg-[#102B30]/70 border border-[#29494D] flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#08191D] border border-[#29494D] flex items-center justify-center text-[#68C9CD] mb-6">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#F5FAFA] mb-3">
                Website
              </h3>
              <p className="text-sm text-[#9DBABC] leading-relaxed mb-6">
                Central ecosystem portal for trading pathways, membership details, retail
                commission structure, and direct access to the Telegram Mini App.
              </p>
            </div>
            <a
              href="#hero"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#68C9CD] hover:text-[#BDE9E7] transition-colors"
            >
              <span>Explore Portal</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </article>

          {/* Telegram Channel */}
          <article className="rounded-2xl p-8 bg-[#102B30]/70 border border-[#68C9CD]/50 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#08191D] border border-[#68C9CD]/50 flex items-center justify-center text-[#68C9CD] mb-6">
                <Send className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#F5FAFA] mb-3">
                Telegram Channel
              </h3>
              <ul className="space-y-2 text-sm text-[#9DBABC] mb-6">
                {TELEGRAM_TOPICS.map((topic) => (
                  <li key={topic} className="flex items-center gap-2">
                    <span className="text-[#68C9CD]" aria-hidden="true">
                      ·
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={SITE_CONFIG.social.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#68C9CD] hover:text-[#BDE9E7] transition-colors"
            >
              <span>Join Telegram Channel</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </article>

          {/* Facebook Page */}
          <article className="rounded-2xl p-8 bg-[#102B30]/70 border border-[#29494D] flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-[#08191D] border border-[#29494D] flex items-center justify-center text-[#68C9CD] mb-6">
                <Share2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#F5FAFA] mb-3">
                Facebook Page
              </h3>
              <ul className="space-y-2 text-sm text-[#9DBABC] mb-6">
                {FACEBOOK_TOPICS.map((topic) => (
                  <li key={topic} className="flex items-center gap-2">
                    <span className="text-[#68C9CD]" aria-hidden="true">
                      ·
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
            {hasFacebook ? (
              <a
                href={SITE_CONFIG.social.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#68C9CD] hover:text-[#BDE9E7] transition-colors"
              >
                <span>Visit Facebook Page</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="text-sm font-medium text-[#9DBABC]">Coming Soon</span>
            )}
          </article>
        </div>
      </div>
    </section>
  );
};
