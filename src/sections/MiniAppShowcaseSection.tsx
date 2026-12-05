import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Award,
  BarChart3,
  Check,
  Compass,
  Home,
  MessageSquare,
  Users,
} from 'lucide-react';
import { MiniAppTab } from '../types';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface MiniAppShowcaseSectionProps {
  onLaunchApp: () => void;
}

const SCREENS: {
  id: MiniAppTab;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'home',
    label: 'Home Dashboard',
    description:
      'Review active pathway status, simulated evaluation metrics, XP level, and weekly group coaching schedules.',
    icon: Home,
  },
  {
    id: 'trading',
    label: 'Trading Account',
    description:
      'Monitor your $5,000 simulated evaluation balance, drawdown headroom, and Self-Trade or Managed Trading status.',
    icon: BarChart3,
  },
  {
    id: 'partners',
    label: 'Partner Program',
    description:
      'Simulate what you earn from direct retail sales, copy referral links, and inspect 5-level attribution.',
    icon: Users,
  },
  {
    id: 'quests',
    label: 'Questing & XP',
    description:
      'Complete onboarding, trading discipline, retail sales, and mentorship quests to unlock ecosystem milestones.',
    icon: Compass,
  },
  {
    id: 'leadership',
    label: 'Leadership Progress',
    description:
      'Follow your progression from Associate toward Diamond based on retail productivity and team support.',
    icon: Award,
  },
  {
    id: 'support',
    label: 'Community & Support',
    description:
      'Access weekly one-hour group education calendars, official Telegram announcements, and member support.',
    icon: MessageSquare,
  },
];

const PhoneScreenContent: React.FC<{ tab: MiniAppTab }> = ({ tab }) => {
  switch (tab) {
    case 'home':
      return (
        <div className="space-y-3.5">
          <div className="p-4 rounded-2xl bg-[#102B30] border border-[#29494D]">
            <p className="text-[11px] uppercase tracking-wider text-[#9DBABC]">
              Active Pathway
            </p>
            <p className="font-display text-lg font-bold text-[#F5FAFA] mt-0.5">
              Self-Trade Starter
            </p>
            <p className="text-xs text-[#68C9CD] mt-1 font-mono-tabular">
              $5,000 Simulated Evaluation
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D]">
              <p className="text-[11px] text-[#9DBABC]">Direct Sales</p>
              <p className="font-mono-tabular text-xl font-bold text-[#F5FAFA] mt-1">
                12
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D]">
              <p className="text-[11px] text-[#9DBABC]">Quest XP</p>
              <p className="font-mono-tabular text-xl font-bold text-[#68C9CD] mt-1">
                405
              </p>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D]">
            <p className="text-xs font-medium text-[#F5FAFA]">Next Group Session</p>
            <p className="text-[11px] text-[#9DBABC] mt-1">
              Weekly 1-Hour Risk & Execution Review · Telegram Hub
            </p>
          </div>
        </div>
      );

    case 'trading':
      return (
        <div className="space-y-3.5">
          <div className="p-4 rounded-2xl bg-[#102B30] border border-[#29494D]">
            <p className="text-[11px] text-[#9DBABC]">Simulated Evaluation Balance</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#68C9CD] mt-1">
              $5,000.00
            </p>
            <p className="text-[11px] text-[#9DBABC] mt-1">
              Non-withdrawable simulated account · Not deposited capital
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D] space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#9DBABC]">Pathway Mode</span>
              <span className="text-[#F5FAFA] font-medium">Self-Trade</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#9DBABC]">Managed Trading</span>
              <span className="text-[#9DBABC]">Coming Soon</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#9DBABC]">Renewals</span>
              <span className="text-[#BDE9E7]">None required</span>
            </div>
          </div>
        </div>
      );

    case 'partners':
      return (
        <div className="space-y-3.5">
          <div className="p-4 rounded-2xl bg-[#102B30] border border-[#29494D]">
            <p className="text-[11px] text-[#9DBABC]">Gross Direct Commissions</p>
            <p className="font-mono-tabular text-2xl font-bold text-[#68C9CD] mt-1">
              $120.00
            </p>
            <p className="text-[11px] text-[#9DBABC] mt-1">
              12 verified $50 Starter sales × $10
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D] space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-[#9DBABC]">Refer 5 Sales</span>
              <span className="font-mono-tabular text-[#68C9CD]">$50 + Bronze Track</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#9DBABC]">Refer 10 Sales</span>
              <span className="font-mono-tabular text-[#BDE9E7]">$100 + Silver Track</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#9DBABC]">Unilevel Attribution</span>
              <span className="text-[#9DBABC]">5 Levels (Pending)</span>
            </div>
          </div>
        </div>
      );

    case 'quests':
      return (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#102B30] border border-[#29494D]">
            <div className="flex justify-between text-[11px] text-[#BDE9E7] mb-1.5">
              <span>Level 2 · Engaged Member</span>
              <span className="font-mono-tabular">405 XP</span>
            </div>
            <div className="h-1.5 rounded-full bg-[#08191D] overflow-hidden">
              <div className="h-full w-2/5 bg-[#68C9CD]" />
            </div>
          </div>
          {[
            { title: 'Join Telegram Channel', xp: '+50 XP', done: true },
            { title: 'First Retail Sale ($10)', xp: '+150 XP', done: true },
            { title: 'Reach 5 Retail Sales ($50)', xp: '+300 XP', done: false },
          ].map((q) => (
            <div
              key={q.title}
              className="p-3 rounded-xl bg-[#08191D] border border-[#29494D] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                    q.done ? 'bg-[#68C9CD] text-[#08191D]' : 'border border-[#29494D]'
                  }`}
                >
                  {q.done && <Check className="w-3 h-3" />}
                </span>
                <span className="text-xs text-[#F5FAFA] truncate">{q.title}</span>
              </div>
              <span className="font-mono-tabular text-[11px] text-[#68C9CD] shrink-0">
                {q.xp}
              </span>
            </div>
          ))}
        </div>
      );

    case 'leadership':
      return (
        <div className="space-y-3.5">
          <div className="p-4 rounded-2xl bg-[#102B30] border border-[#29494D]">
            <p className="text-[11px] text-[#9DBABC]">Current Rank</p>
            <p className="font-display text-xl font-bold text-[#F5FAFA] mt-1">
              Associate
            </p>
            <p className="text-[11px] text-[#68C9CD] mt-1">
              Next Milestone: Bronze · Verified Retail Focus
            </p>
          </div>
          <div className="space-y-2">
            {['Associate', 'Bronze', 'Silver', 'Gold'].map((rank, i) => (
              <div
                key={rank}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D]"
              >
                <span className="text-xs font-medium text-[#F5FAFA]">{rank}</span>
                <span className="font-mono-tabular text-[11px] text-[#9DBABC]">
                  {i === 0 ? 'Active' : `Tier 0${i + 1}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'support':
      return (
        <div className="space-y-3.5">
          <div className="p-4 rounded-2xl bg-[#102B30] border border-[#29494D]">
            <p className="text-xs font-semibold text-[#F5FAFA]">
              Weekly 1-Hour Group Support
            </p>
            <p className="text-[11px] text-[#9DBABC] mt-1 leading-relaxed">
              Live educational sessions covering execution discipline, risk management,
              and Q&amp;A.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D] space-y-2 text-xs">
            <p className="font-medium text-[#BDE9E7]">Official Telegram Channel</p>
            <p className="text-[11px] text-[#9DBABC]">
              Announcements, updates, education schedules, and partner guides.
            </p>
          </div>
        </div>
      );
  }
};

export const MiniAppShowcaseSection: React.FC<MiniAppShowcaseSectionProps> = ({
  onLaunchApp,
}) => {
  const [activeTab, setActiveTab] = useState<MiniAppTab>('partners');
  const reducedMotion = useReducedMotion();

  return (
    <section className="py-24 sm:py-32 bg-gradient-to-b from-[#08191D] to-[#102B30]/60 border-b border-[#29494D]/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
        {/* Left Controls */}
        <div className="lg:col-span-6">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
            TELEGRAM MINI APP
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA] mb-6">
            Your ecosystem inside <span className="text-[#68C9CD]">Telegram.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#9DBABC] leading-relaxed mb-8">
            Switch between screens below to inspect the trading dashboard, partner earning
            planner, and interactive quest tracker—or open the full app directly.
          </p>

          <div className="space-y-2.5 mb-8" role="tablist" aria-label="Mini App screens">
            {SCREENS.map((screen, index) => {
              const Icon = screen.icon;
              const active = activeTab === screen.id;
              return (
                <button
                  key={screen.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(screen.id)}
                  className={`w-full text-left px-5 py-3.5 rounded-2xl border transition-all duration-150 flex items-start gap-4 ${
                    active
                      ? 'bg-[#102B30] border-[#68C9CD]'
                      : 'bg-[#08191D]/60 border-[#29494D] hover:border-[#68C9CD]/50'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      active
                        ? 'bg-[#68C9CD] text-[#08191D]'
                        : 'bg-[#102B30] text-[#9DBABC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-xs text-[#68C9CD]">
                        0{index + 1}
                      </span>
                      <span className="font-display text-base font-bold text-[#F5FAFA]">
                        {screen.label}
                      </span>
                    </div>
                    {active && (
                      <p className="text-xs sm:text-sm text-[#9DBABC] mt-1.5 leading-relaxed">
                        {screen.description}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onLaunchApp}
            className="inline-flex items-center gap-2 px-7 py-3.5 min-h-[48px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm sm:text-base hover:bg-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Full App (/app)</span>
            <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Right Smartphone Mockup */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-[360px] rounded-[42px] p-3 bg-[#102B30] border-2 border-[#29494D] shadow-[0_32px_80px_rgba(0,0,0,0.55)]">
            <div className="rounded-[32px] bg-[#08191D] border border-[#29494D] overflow-hidden flex flex-col h-[600px]">
              {/* Phone Top Bar */}
              <div className="px-5 pt-4 pb-3 border-b border-[#29494D] flex items-center justify-between">
                <span className="font-display text-base font-bold text-[#F5FAFA]">
                  quidproquo<span className="text-[#68C9CD]">.</span>
                </span>
                <span className="text-[11px] font-mono-tabular text-[#9DBABC]">
                  Mini App
                </span>
              </div>

              {/* Screen Transition Area */}
              <div className="flex-1 p-5 overflow-y-auto">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <p className="text-xs font-medium text-[#68C9CD] mb-3">
                      {SCREENS.find((s) => s.id === activeTab)?.label}
                    </p>
                    <PhoneScreenContent tab={activeTab} />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Phone Bottom Tab Bar */}
              <div className="px-1.5 py-2.5 bg-[#102B30]/90 border-t border-[#29494D] grid grid-cols-6 gap-0.5">
                {SCREENS.map((s) => {
                  const Icon = s.icon;
                  const isActive = activeTab === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setActiveTab(s.id)}
                      className={`flex flex-col items-center justify-center py-1.5 rounded-lg transition-colors ${
                        isActive ? 'text-[#68C9CD]' : 'text-[#9DBABC] hover:text-[#F5FAFA]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="text-[9px] mt-1 font-medium truncate max-w-full">
                        {s.label.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
