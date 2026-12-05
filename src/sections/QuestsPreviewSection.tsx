import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Compass, Sparkles } from 'lucide-react';
import { EARNING_SCENARIOS, QUEST_ITEMS } from '../data/quests';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface QuestsPreviewSectionProps {
  onLaunchApp: () => void;
}

export const QuestsPreviewSection: React.FC<QuestsPreviewSectionProps> = ({
  onLaunchApp,
}) => {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    EARNING_SCENARIOS[1].id
  );
  const [checkedQuestIds, setCheckedQuestIds] = useState<string[]>([
    'q-join-telegram',
    'q-first-retail-sale',
  ]);
  const reducedMotion = useReducedMotion();

  const activeScenario =
    EARNING_SCENARIOS.find((s) => s.id === selectedScenarioId) || EARNING_SCENARIOS[0];

  const toggleQuest = (id: string) => {
    setCheckedQuestIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const featuredQuests = QUEST_ITEMS.slice(0, 6);
  const completedXp = featuredQuests
    .filter((q) => checkedQuestIds.includes(q.id))
    .reduce((sum, q) => sum + q.xp, 0);
  const totalXp = featuredQuests.reduce((sum, q) => sum + q.xp, 0);
  const progressPct = Math.round((completedXp / totalXp) * 100);

  return (
    <section className="py-24 sm:py-32 bg-gradient-to-b from-[#08191D] via-[#102B30]/40 to-[#08191D] border-b border-[#29494D]/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#68C9CD] mb-4">
              ACTION PATHS &amp; QUESTING
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#F5FAFA]">
              See what each action <span className="text-[#68C9CD]">unlocks.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#9DBABC] max-w-lg">
            Explore how trading participation, verified retail sales, and weekly
            leadership quests translate into direct commissions and ecosystem milestones.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: "If You Do This" Earning Scenario Explorer */}
          <div className="lg:col-span-6 rounded-3xl p-7 sm:p-9 bg-[#102B30]/75 border border-[#29494D] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-3 mb-6">
                <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#68C9CD]">
                  ACTION-TO-REWARD SCENARIOS
                </span>
                <span className="font-mono-tabular text-xs text-[#9DBABC]">
                  20% Direct Retail Rate
                </span>
              </div>

              {/* Scenario Selector Tabs */}
              <div
                className="grid grid-cols-2 gap-2.5 mb-7"
                role="tablist"
                aria-label="Action scenarios"
              >
                {EARNING_SCENARIOS.map((scenario) => {
                  const active = scenario.id === selectedScenarioId;
                  return (
                    <button
                      key={scenario.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedScenarioId(scenario.id)}
                      className={`text-left px-4 py-3.5 rounded-2xl border transition-all duration-150 ${
                        active
                          ? 'bg-[#08191D] border-[#68C9CD] shadow-[0_0_24px_rgba(104,201,205,0.12)]'
                          : 'bg-[#08191D]/50 border-[#29494D] hover:border-[#68C9CD]/50'
                      }`}
                    >
                      <div className="font-display text-sm font-bold text-[#F5FAFA]">
                        {scenario.actionTitle}
                      </div>
                      <div className="text-xs text-[#9DBABC] mt-0.5 truncate">
                        {scenario.actionSubtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Animated Scenario Result */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-2xl p-6 bg-[#08191D] border border-[#29494D]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[#29494D]">
                    <div>
                      <p className="text-xs text-[#9DBABC]">Gross Direct Commission</p>
                      <p className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[#68C9CD] mt-1">
                        ${activeScenario.directCommissionUsd} USD
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-xs text-[#9DBABC]">Rank Direction</p>
                      <p className="font-display text-base font-bold text-[#BDE9E7] mt-1">
                        {activeScenario.rankDirection}
                      </p>
                    </div>
                  </div>

                  <ul className="pt-5 space-y-2.5">
                    {activeScenario.unlocks.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#F5FAFA]"
                      >
                        <Check
                          className="w-4 h-4 text-[#68C9CD] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <p className="mt-6 text-xs text-[#9DBABC] leading-relaxed">
              Direct commissions apply strictly to verified completed $50 Starter retail
              sales. Trading payouts depend on evaluation provider rules. No income is
              guaranteed.
            </p>
          </div>

          {/* Right: Interactive Quest Checklist Preview */}
          <div className="lg:col-span-6 rounded-3xl p-7 sm:p-9 bg-[#102B30]/75 border border-[#29494D] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#68C9CD]">
                  <Compass className="w-4 h-4" aria-hidden="true" />
                  <span>INTERACTIVE QUEST TRACKER</span>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-[#BDE9E7]">
                  {completedXp} / {totalXp} XP
                </span>
              </div>

              {/* Animated XP Bar */}
              <div className="h-2 w-full rounded-full bg-[#08191D] border border-[#29494D] overflow-hidden mb-6">
                <motion.div
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-gradient-to-r from-[#68C9CD] to-[#BDE9E7]"
                />
              </div>

              <div className="space-y-2.5">
                {featuredQuests.map((quest) => {
                  const done = checkedQuestIds.includes(quest.id);
                  return (
                    <button
                      key={quest.id}
                      type="button"
                      onClick={() => toggleQuest(quest.id)}
                      className={`w-full text-left px-4 py-3.5 rounded-2xl border transition-all duration-150 flex items-center justify-between gap-4 ${
                        done
                          ? 'bg-[#08191D] border-[#68C9CD]/70'
                          : 'bg-[#08191D]/55 border-[#29494D] hover:border-[#68C9CD]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-[#68C9CD] border-[#68C9CD] text-[#08191D]'
                              : 'bg-[#102B30] border-[#29494D] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold truncate ${
                              done ? 'text-[#BDE9E7]' : 'text-[#F5FAFA]'
                            }`}
                          >
                            {quest.title}
                          </p>
                          <p className="text-xs text-[#9DBABC] truncate">
                            {quest.rewardLabel}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular text-xs text-[#68C9CD] shrink-0">
                        +{quest.xp} XP
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-[#29494D] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#9DBABC]">
                <Sparkles className="w-4 h-4 text-[#68C9CD]" aria-hidden="true" />
                <span>Full 11-quest tracker &amp; partner ledger inside the app</span>
              </div>
              <button
                type="button"
                onClick={onLaunchApp}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Quests in App</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
