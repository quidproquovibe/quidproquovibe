import React from 'react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { DisclosurePanel } from '../types';

interface FooterProps {
  onOpenDisclosure: (id: DisclosurePanel['id']) => void;
  onNavigateAdmin?: () => void;
}

const FOOTER_NAV = [
  { label: 'About', href: '#about' },
  { label: 'Trading', href: '#trading' },
  { label: 'Partners', href: '#partners' },
  { label: 'Leadership', href: '#leadership' },
  { label: 'FAQ', href: '#faq' },
];

const DISCLOSURE_LINKS: { id: DisclosurePanel['id']; label: string }[] = [
  { id: 'privacy', label: 'Privacy' },
  { id: 'terms', label: 'Terms' },
  { id: 'risk', label: 'Risk Disclosure' },
  { id: 'compensation', label: 'Compensation Disclosure' },
];

export const Footer: React.FC<FooterProps> = ({
  onOpenDisclosure,
  onNavigateAdmin,
}) => {
  const { isAdmin } = useAuth();
  const hasFacebook = Boolean(SITE_CONFIG.social.facebookUrl);

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#08191D] text-[#9DBABC] py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#29494D]">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#hero"
              onClick={(e) => handleAnchor(e, '#hero')}
              className="font-display text-2xl font-bold text-[#F5FAFA] tracking-tight inline-block mb-3"
            >
              quidproquo<span className="text-[#68C9CD]">.</span>
            </a>
            <p className="text-sm font-medium text-[#F5FAFA] mb-1">
              {SITE_CONFIG.tagline}
            </p>
            <p className="text-sm text-[#9DBABC]">{SITE_CONFIG.philosophy}</p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5FAFA] mb-4">
              Ecosystem
            </p>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6 text-sm">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleAnchor(e, item.href)}
                    className="hover:text-[#68C9CD] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={SITE_CONFIG.social.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#68C9CD] transition-colors"
                >
                  Telegram
                </a>
              </li>
              <li>
                {hasFacebook ? (
                  <a
                    href={SITE_CONFIG.social.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#68C9CD] transition-colors"
                  >
                    Facebook
                  </a>
                ) : (
                  <span className="text-[#9DBABC]/70">Facebook (Coming Soon)</span>
                )}
              </li>
              {isAdmin && onNavigateAdmin && (
                <li>
                  <button
                    type="button"
                    onClick={onNavigateAdmin}
                    className="text-[#68C9CD] hover:text-[#BDE9E7] transition-colors text-left font-medium"
                  >
                    Admin Console
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Disclosures Column */}
          <div className="md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5FAFA] mb-4">
              Disclosures
            </p>
            <ul className="space-y-2.5 text-sm">
              {DISCLOSURE_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onOpenDisclosure(link.id)}
                    className="text-left hover:text-[#68C9CD] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9DBABC]/80">
          <p>© {new Date().getFullYear()} quidproquo. All rights reserved.</p>
          <p>
            Simulated prop evaluations are not deposited customer capital. No earnings or
            returns are guaranteed.
          </p>
        </div>
      </div>
    </footer>
  );
};
