import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Calendar,
  Check,
  Compass,
  Copy,
  Crown,
  GitBranch,
  HelpCircle,
  Home,
  Lock,
  LogIn,
  LogOut,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { VipDashboardPanel } from '../components/VipDashboardPanel';
import { useAuth } from '../context/AuthContext';
import { LEADERSHIP_RANKS, NETWORK_LEVELS } from '../data/content';
import { EARNING_SCENARIOS, QUEST_ITEMS, QuestCategory } from '../data/quests';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTelegramWebApp } from '../hooks/useTelegramWebApp';
import {
  discoverEvmWallets,
  Eip1193Provider,
  EvmWalletOption,
  formatShortWallet,
} from '../lib/evmWallet';
import {
  fetchSponsorReferrals,
  fetchUnilevelGenealogy,
  fetchUserPaymentClaims,
  fetchUserVipApplications,
  fetchUserVipPayoutRequests,
  fetchUserWithdrawalRequests,
  fetchVipAccount,
  fetchVipBriefings,
  MIN_WITHDRAWAL_USD,
  PaymentClaimDoc,
  ReferralRecord,
  submitStarterPaymentClaim,
  submitWithdrawalRequest,
  UnilevelGenealogyNode,
  VipAccountDoc,
  VipApplicationDoc,
  VipBriefingDoc,
  VipPayoutRequestDoc,
  WithdrawalRequestDoc,
} from '../services/firestoreService';
import { MiniAppTab, PathwayId } from '../types';

interface MiniAppPageProps {
  initialTab?: MiniAppTab;
  onBackToSite: () => void;
  onGoAdmin: () => void;
}

const MINI_APP_TABS: {
  id: MiniAppTab;
  label: string;
  mobileLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
  { id: 'trading', label: 'Trading', mobileLabel: 'Trade', icon: BarChart3 },
  { id: 'vip', label: 'VIP Reserve', mobileLabel: 'VIP', icon: Crown },
  { id: 'partners', label: 'Partners', mobileLabel: 'Partners', icon: Users },
  { id: 'quests', label: 'Quests', mobileLabel: 'Quests', icon: Compass },
  { id: 'leadership', label: 'Leadership', mobileLabel: 'Ranks', icon: Award },
  { id: 'support', label: 'Support', mobileLabel: 'Support', icon: HelpCircle },
];

export const MiniAppPage: React.FC<MiniAppPageProps> = ({
  initialTab,
  onBackToSite,
  onGoAdmin,
}) => {
  const {
    user,
    authReady,
    memberProfile,
    isAdmin,
    capturedRefCode,
    telegramAuthConfigured,
    connectedWalletAddress,
    signInWithGoogle,
    signInWithTelegram,
    signInWithEvmWallet,
    signOutUser,
    completeRegistration,
    saveQuestsProgress,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<MiniAppTab>(initialTab || 'home');
  const [selectedPathway, setSelectedPathway] = useState<PathwayId>('self-trade');
  const [questFilter, setQuestFilter] = useState<'all' | QuestCategory>('all');
  const [localQuests, setLocalQuests] = useState<string[]>([]);
  const [sponsorReferrals, setSponsorReferrals] = useState<ReferralRecord[]>([]);
  const [registerBusy, setRegisterBusy] = useState(false);
  const [walletBusy, setWalletBusy] = useState(false);
  const [walletOptions, setWalletOptions] = useState<EvmWalletOption[]>([]);
  const [registerError, setRegisterError] = useState('');
  const [walletStatusNote, setWalletStatusNote] = useState('');
  const [telegramInput, setTelegramInput] = useState('');
  const [sponsorInput, setSponsorInput] = useState(capturedRefCode || '');
  const [autoAuthTried, setAutoAuthTried] = useState(false);

  // Interactive Partner "If You Do This" Scenario State
  const [scenarioSales, setScenarioSales] = useState<number>(10);
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    EARNING_SCENARIOS[2].id
  );
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedTgLink, setCopiedTgLink] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [paymentClaims, setPaymentClaims] = useState<PaymentClaimDoc[]>([]);
  const [genealogyNodes, setGenealogyNodes] = useState<UnilevelGenealogyNode[]>([]);
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequestDoc[]>([]);
  const [withdrawAmountInput, setWithdrawAmountInput] = useState('10');
  const [withdrawWalletInput, setWithdrawWalletInput] = useState('');
  const [withdrawBusy, setWithdrawBusy] = useState(false);
  const [withdrawError, setWithdrawError] = useState('');
  const [withdrawSuccess, setWithdrawSuccess] = useState('');
  const [txHashInput, setTxHashInput] = useState('');
  const [txBusy, setTxBusy] = useState(false);
  const [txError, setTxError] = useState('');
  const [txSuccess, setTxSuccess] = useState('');

  const [vipAccount, setVipAccount] = useState<VipAccountDoc | null>(null);
  const [vipApplications, setVipApplications] = useState<VipApplicationDoc[]>([]);
  const [vipPayouts, setVipPayouts] = useState<VipPayoutRequestDoc[]>([]);
  const [vipBriefings, setVipBriefings] = useState<VipBriefingDoc[]>([]);

  const reducedMotion = useReducedMotion();
  const { isTelegramEnv, tgUser, initData, openExternalUrl } = useTelegramWebApp();

  useEffect(() => {
    if (tgUser?.username && !telegramInput) {
      setTelegramInput(`@${tgUser.username}`);
    }
  }, [tgUser, telegramInput]);

  useEffect(() => {
    if (capturedRefCode && !sponsorInput) {
      setSponsorInput(capturedRefCode);
    }
  }, [capturedRefCode, sponsorInput]);

  useEffect(() => {
    if (
      authReady &&
      !user &&
      isTelegramEnv &&
      initData &&
      telegramAuthConfigured &&
      !autoAuthTried
    ) {
      setAutoAuthTried(true);
      signInWithTelegram(initData).catch(() => {
        // User can tap button explicitly if silent sign-in fails
      });
    }
  }, [
    authReady,
    user,
    isTelegramEnv,
    initData,
    telegramAuthConfigured,
    autoAuthTried,
    signInWithTelegram,
  ]);

  useEffect(() => {
    if (memberProfile) {
      setLocalQuests(memberProfile.completedQuestIds || []);
    }
  }, [memberProfile]);

  useEffect(() => {
    if (connectedWalletAddress && !withdrawWalletInput) {
      setWithdrawWalletInput(connectedWalletAddress);
    }
  }, [connectedWalletAddress, withdrawWalletInput]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (!user) {
      setVipAccount(null);
      setVipApplications([]);
      setVipPayouts([]);
      setVipBriefings([]);
      return;
    }
    fetchVipAccount(user.uid)
      .then((acc) => setVipAccount(acc))
      .catch(() => {});
    fetchUserVipApplications(user.uid)
      .then((apps) => setVipApplications(apps))
      .catch(() => {});
    fetchUserVipPayoutRequests(user.uid)
      .then((reqs) => setVipPayouts(reqs))
      .catch(() => {});
    fetchVipBriefings()
      .then((briefs) => setVipBriefings(briefs))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!user || !memberProfile) {
      setSponsorReferrals([]);
      setGenealogyNodes([]);
      setWithdrawalRequests([]);
      return;
    }
    fetchSponsorReferrals(memberProfile.uid)
      .then((records) => setSponsorReferrals(records))
      .catch(() => {});
    fetchUnilevelGenealogy(memberProfile.uid)
      .then((nodes) => setGenealogyNodes(nodes))
      .catch(() => {});
    fetchUserPaymentClaims(memberProfile.uid)
      .then((claims) => setPaymentClaims(claims))
      .catch(() => {});
    fetchUserWithdrawalRequests(memberProfile.uid)
      .then((reqs) => setWithdrawalRequests(reqs))
      .catch(() => {});
  }, [user, memberProfile]);

  const activeQuestList = memberProfile ? memberProfile.completedQuestIds : localQuests;
  const totalXp = QUEST_ITEMS.reduce((sum, q) => sum + q.xp, 0);
  const earnedXp = QUEST_ITEMS.filter((q) => activeQuestList.includes(q.id)).reduce(
    (sum, q) => sum + q.xp,
    0
  );
  const xpProgress = Math.round((earnedXp / totalXp) * 100);
  const questLevel =
    earnedXp >= 1100
      ? 'Level 4 · Ecosystem Steward'
      : earnedXp >= 600
      ? 'Level 3 · Active Builder'
      : earnedXp >= 200
      ? 'Level 2 · Engaged Member'
      : 'Level 1 · New Explorer';

  const isStarterActive = memberProfile?.accountType === 'starter_active';
  const metrics = {
    evalBalance: isStarterActive ? 5000 : 0,
    evalEquity: isStarterActive ? 5000 : 0,
    verifiedSales: memberProfile?.directSalesCount ?? 0,
    directCommission: memberProfile?.grossCommissionUsd ?? 0,
    pendingReferrals: sponsorReferrals.filter((r) => r.status === 'registered').length,
    rank: memberProfile?.rank ?? 'Associate',
  };

  const referralUrl =
    memberProfile && typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}?ref=${memberProfile.referralCode}`
      : '';

  const telegramBotReferralUrl = memberProfile
    ? `https://t.me/${SITE_CONFIG.social.telegramBotUsername}?start=${memberProfile.referralCode}`
    : '';

  const handleCopyReferral = () => {
    if (!referralUrl) return;
    navigator.clipboard?.writeText(referralUrl).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleCopyTelegramReferral = () => {
    if (!telegramBotReferralUrl) return;
    navigator.clipboard?.writeText(telegramBotReferralUrl).catch(() => {});
    setCopiedTgLink(true);
    window.setTimeout(() => setCopiedTgLink(false), 1800);
  };

  const handleCopyWallet = () => {
    navigator.clipboard?.writeText(SITE_CONFIG.payment.address).catch(() => {});
    setCopiedWallet(true);
    window.setTimeout(() => setCopiedWallet(false), 1800);
  };

  const handleSubmitPaymentTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !memberProfile) return;
    setTxError('');
    setTxSuccess('');
    setTxBusy(true);
    try {
      const created = await submitStarterPaymentClaim({
        uid: user.uid,
        memberName: memberProfile.displayName,
        telegramHandle: memberProfile.telegramHandle,
        sponsorCode: memberProfile.referredByCode,
        txHash: txHashInput,
      });
      setPaymentClaims((prev) => [created, ...prev]);
      setTxHashInput('');
      setTxSuccess('Payment confirmation submitted. Admin verification activates your Starter account.');
    } catch (err) {
      setTxError(
        err instanceof Error ? err.message : 'Unable to submit transaction hash.'
      );
    } finally {
      setTxBusy(false);
    }
  };

  const reservedWithdrawalUsd = withdrawalRequests
    .filter((r) => r.status !== 'rejected')
    .reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
  const availableCommissionUsd = Math.max(
    0,
    (memberProfile?.grossCommissionUsd ?? 0) - reservedWithdrawalUsd
  );

  const handleSubmitWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !memberProfile) return;
    setWithdrawError('');
    setWithdrawSuccess('');
    setWithdrawBusy(true);
    try {
      const created = await submitWithdrawalRequest({
        uid: user.uid,
        memberName: memberProfile.displayName,
        telegramHandle: memberProfile.telegramHandle,
        amountUsd: Number(withdrawAmountInput),
        walletAddress: withdrawWalletInput || connectedWalletAddress,
      });
      setWithdrawalRequests((prev) => [created, ...prev]);
      setWithdrawSuccess(
        `Withdrawal request for $${created.amountUsd.toFixed(2)} USDC-ARB20 submitted for admin payout.`
      );
    } catch (err) {
      setWithdrawError(
        err instanceof Error ? err.message : 'Unable to submit withdrawal request.'
      );
    } finally {
      setWithdrawBusy(false);
    }
  };

  const handleQuickAffiliateSetup = async () => {
    setRegisterError('');
    setRegisterBusy(true);
    try {
      let currentUser = user;
      if (!currentUser) {
        if (isTelegramEnv && initData) {
          currentUser = await signInWithTelegram(initData);
        } else {
          currentUser = await signInWithGoogle();
        }
      }
      if (!currentUser) return;
      const tgFullName = [tgUser?.first_name, tgUser?.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();
      await completeRegistration({
        displayName:
          currentUser.displayName || tgFullName || tgUser?.username || 'quidproquo. Partner',
        telegramHandle:
          telegramInput.trim() || (tgUser?.username ? `@${tgUser.username}` : ''),
        accountType: 'affiliate',
        pathway: 'self-trade',
        sponsorCodeOverride: sponsorInput || capturedRefCode,
      });
    } catch (err) {
      setRegisterError(
        err instanceof Error ? err.message : 'Unable to complete registration.'
      );
    } finally {
      setRegisterBusy(false);
    }
  };

  const handleEvmWalletConnect = async (selectedProvider?: Eip1193Provider) => {
    setRegisterError('');
    setWalletStatusNote('');
    setWalletBusy(true);
    try {
      let provider = selectedProvider;
      if (!provider) {
        const detected = await discoverEvmWallets();
        if (detected.length > 1) {
          setWalletOptions(detected);
          setWalletBusy(false);
          return;
        }
        provider = detected[0]?.provider;
      }

      setWalletOptions([]);
      const { user: walletUser, address } = await signInWithEvmWallet(provider);

      if (!memberProfile) {
        await completeRegistration({
          displayName: walletUser.displayName || formatShortWallet(address) || 'Wallet Member',
          telegramHandle:
            telegramInput.trim() || (tgUser?.username ? `@${tgUser.username}` : ''),
          walletAddress: address,
          accountType: 'affiliate',
          pathway: 'self-trade',
          sponsorCodeOverride: sponsorInput || capturedRefCode,
        });
      } else {
        setWalletStatusNote(`Verified EVM wallet ${formatShortWallet(address)} linked.`);
      }
    } catch (err) {
      setRegisterError(
        err instanceof Error ? err.message : 'Unable to connect EVM wallet.'
      );
    } finally {
      setWalletBusy(false);
    }
  };

  const toggleQuest = async (id: string) => {
    const nextIds = activeQuestList.includes(id)
      ? activeQuestList.filter((item) => item !== id)
      : [...activeQuestList, id];
    const nextXp = QUEST_ITEMS.filter((q) => nextIds.includes(q.id)).reduce(
      (sum, q) => sum + q.xp,
      0
    );

    if (memberProfile) {
      await saveQuestsProgress(nextIds, nextXp);
    } else {
      setLocalQuests(nextIds);
    }
  };

  const resetQuests = async () => {
    if (memberProfile) {
      await saveQuestsProgress([], 0);
    } else {
      setLocalQuests([]);
    }
  };

  const filteredQuests =
    questFilter === 'all'
      ? QUEST_ITEMS
      : QUEST_ITEMS.filter((q) => q.category === questFilter);

  const activeScenario =
    EARNING_SCENARIOS.find((s) => s.id === selectedScenarioId) || EARNING_SCENARIOS[0];

  const scenarioGrossCommission =
    scenarioSales * SITE_CONFIG.pricing.directCommissionUsd;

  return (
    <div className="min-h-screen bg-[#08191D] text-[#F5FAFA] flex flex-col">
      {/* Compact Sticky App Header */}
      <header className="sticky top-0 z-40 h-14 px-4 sm:px-8 bg-[#08191D]/92 backdrop-blur-md border-b border-[#29494D] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {!isTelegramEnv && (
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9DBABC] hover:text-[#F5FAFA] min-h-[40px] pr-2 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Website</span>
            </button>
          )}
          <span className="font-display text-lg font-bold tracking-tight text-[#F5FAFA] whitespace-nowrap">
            quidproquo<span className="text-[#68C9CD]">.</span>
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={onGoAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#102B30] border border-[#68C9CD]/60 text-xs font-semibold text-[#68C9CD] hover:bg-[#68C9CD] hover:text-[#08191D] transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {user ? (
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl border border-[#29494D] text-xs font-medium text-[#9DBABC] hover:text-[#F5FAFA] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleQuickAffiliateSetup}
              disabled={registerBusy}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-xl bg-[#68C9CD] text-[#08191D] text-xs font-semibold hover:bg-[#BDE9E7] transition-colors whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isTelegramEnv ? 'Telegram Sign In' : 'Sign In'}</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Responsive Container */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 pb-24 lg:pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Navigation Rail */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-22 rounded-2xl p-4 bg-[#102B30]/70 border border-[#29494D] space-y-1.5">
            {MINI_APP_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              const isVipTab = tab.id === 'vip';
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full px-4 py-3 rounded-xl text-sm font-medium flex items-center justify-between gap-3 transition-colors ${
                    active
                      ? isVipTab
                        ? 'bg-[#E6C67A] text-[#081316] font-semibold'
                        : 'bg-[#68C9CD] text-[#08191D] font-semibold'
                      : isVipTab
                      ? 'text-[#E6C67A] hover:bg-[#081417] border border-[#E6C67A]/25'
                      : 'text-[#9DBABC] hover:text-[#F5FAFA] hover:bg-[#08191D]/50'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.id === 'quests' && (
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        active ? 'text-[#08191D]' : 'text-[#68C9CD]'
                      }`}
                    >
                      {activeQuestList.length}/{QUEST_ITEMS.length}
                    </span>
                  )}
                  {isVipTab && vipAccount?.status === 'active' && (
                    <span
                      className={`font-mono-tabular text-[10px] uppercase ${
                        active ? 'text-[#081316]' : 'text-[#E6C67A]'
                      }`}
                    >
                      Active
                    </span>
                  )}
                </button>
              );
            })}

            <div className="pt-4 mt-4 border-t border-[#29494D] space-y-2.5">
              <div className="px-2">
                <div className="flex justify-between text-[11px] text-[#9DBABC] mb-1.5">
                  <span>Ecosystem XP</span>
                  <span className="font-mono-tabular text-[#68C9CD]">
                    {earnedXp}/{totalXp}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[#08191D] overflow-hidden">
                  <div
                    className="h-full bg-[#68C9CD] transition-all duration-300"
                    style={{ width: `${xpProgress}%` }}
                  />
                </div>
              </div>

              <a
                href={SITE_CONFIG.social.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full px-4 py-2.5 rounded-xl border border-[#29494D] text-xs font-medium text-[#BDE9E7] hover:border-[#68C9CD] inline-flex items-center justify-between transition-colors"
              >
                <span>Telegram Channel</span>
                <Send className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </aside>

        {/* Active Module Content */}
        <main className="lg:col-span-9 min-w-0">
          {/* Registration Banner if signed out or profile incomplete */}
          {!memberProfile && (
            <div className="mb-6 rounded-2xl p-6 bg-[#102B30]/85 border border-[#68C9CD]/50 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                    FREE AFFILIATE &amp; MEMBER ACCOUNT
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#F5FAFA]">
                    Activate your unique trackable referral link
                  </h2>
                  <p className="text-xs sm:text-sm text-[#9DBABC] mt-1">
                    {isTelegramEnv
                      ? 'Continue with Telegram in one tap to generate your personal referral code, track signups in real time, and save quest progress.'
                      : 'Sign in with Google to generate your personal referral code, track signups in real time, and save quest progress.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  maxLength={64}
                  value={telegramInput}
                  onChange={(e) => setTelegramInput(e.target.value)}
                  placeholder="Telegram @handle (optional)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D] text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                />
                <input
                  type="text"
                  maxLength={20}
                  value={sponsorInput}
                  onChange={(e) => setSponsorInput(e.target.value.toUpperCase())}
                  placeholder="Sponsor Code QPQ... (optional)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D] font-mono-tabular text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                />
                <button
                  type="button"
                  onClick={handleQuickAffiliateSetup}
                  disabled={registerBusy || walletBusy}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs hover:bg-[#BDE9E7] disabled:opacity-60 transition-colors"
                >
                  {registerBusy
                    ? 'Creating Profile...'
                    : user
                    ? 'Generate My Referral Link'
                    : isTelegramEnv
                    ? 'Continue with Telegram'
                    : 'Sign In & Register Free'}
                </button>
                {!user && (
                  <button
                    type="button"
                    onClick={() => handleEvmWalletConnect()}
                    disabled={registerBusy || walletBusy}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#68C9CD]/70 bg-[#08191D] text-[#F5FAFA] font-semibold text-xs inline-flex items-center justify-center gap-2 hover:border-[#68C9CD] disabled:opacity-60 transition-colors"
                  >
                    <Wallet className="w-4 h-4 text-[#68C9CD]" />
                    <span>{walletBusy ? 'Signing...' : 'EVM Wallet Login'}</span>
                  </button>
                )}
              </div>
              {walletOptions.length > 1 && (
                <div className="pt-1 space-y-2">
                  <p className="text-[11px] font-medium text-[#BDE9E7]">
                    Select your EVM wallet to sign in:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {walletOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleEvmWalletConnect(opt.provider)}
                        className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-xs text-[#F5FAFA]"
                      >
                        <Wallet className="w-3.5 h-3.5 text-[#68C9CD]" />
                        <span>{opt.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {isTelegramEnv && !user && !telegramAuthConfigured && typeof window !== 'undefined' && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-[11px] text-[#9DBABC]">
                  <span>
                    Prefer Google Sign-In? Telegram&apos;s in-app viewer blocks Google popups—open in your phone browser instead.
                  </span>
                  <button
                    type="button"
                    onClick={() => openExternalUrl(window.location.href)}
                    className="inline-flex items-center gap-1 text-[#68C9CD] font-semibold hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Open in Browser</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {registerError && (
                <p className="text-xs text-rose-300" role="alert">
                  {registerError}
                </p>
              )}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {activeTab === 'home' && (
                <>
                  <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/80 border border-[#29494D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-mono-tabular uppercase tracking-[0.16em] text-[#68C9CD] mb-2">
                        {memberProfile
                          ? `${memberProfile.displayName} · ${memberProfile.referralCode}`
                          : tgUser?.first_name
                          ? `Welcome, ${tgUser.first_name}`
                          : 'Member Overview'}
                      </p>
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5FAFA] mb-2">
                        quidproquo. Ecosystem Dashboard
                      </h1>
                      <p className="text-sm text-[#9DBABC] leading-relaxed">
                        All displayed simulated evaluation figures are non-withdrawable
                        trading metrics, not deposited customer capital.
                      </p>
                      {walletStatusNote && (
                        <p className="text-xs text-[#68C9CD] mt-2">{walletStatusNote}</p>
                      )}
                    </div>
                    {memberProfile && (
                      <div className="shrink-0">
                        {connectedWalletAddress ? (
                          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#08191D] border border-[#68C9CD]/50 text-xs font-mono-tabular text-[#BDE9E7]">
                            <Wallet className="w-3.5 h-3.5 text-[#68C9CD]" />
                            <span>{formatShortWallet(connectedWalletAddress)}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={walletBusy}
                            onClick={() => handleEvmWalletConnect()}
                            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-xs font-semibold text-[#BDE9E7] transition-colors whitespace-nowrap"
                          >
                            <Wallet className="w-3.5 h-3.5 text-[#68C9CD]" />
                            <span>{walletBusy ? 'Connecting...' : 'Link EVM Wallet'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="rounded-2xl p-5 bg-[#102B30]/60 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Simulated Evaluation</p>
                      <p className="font-mono-tabular text-2xl font-bold text-[#68C9CD] mt-2">
                        ${metrics.evalBalance.toLocaleString('en-US')}
                      </p>
                      <p className="text-[11px] text-[#9DBABC] mt-1">
                        {isStarterActive ? 'Starter Active' : 'Pending Starter Activation'}
                      </p>
                    </div>
                    <div className="rounded-2xl p-5 bg-[#102B30]/60 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Verified Retail Sales</p>
                      <p className="font-mono-tabular text-2xl font-bold text-[#F5FAFA] mt-2">
                        {metrics.verifiedSales}
                      </p>
                      <p className="text-[11px] text-[#9DBABC] mt-1">
                        ${availableCommissionUsd.toFixed(2)} withdrawable (${metrics.directCommission} earned)
                      </p>
                    </div>
                    <div className="rounded-2xl p-5 bg-[#102B30]/60 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Quest Progress</p>
                      <p className="font-mono-tabular text-2xl font-bold text-[#BDE9E7] mt-2">
                        {earnedXp} XP
                      </p>
                      <p className="text-[11px] text-[#9DBABC] mt-1">
                        {activeQuestList.length} of {QUEST_ITEMS.length} quests completed
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('partners')}
                      className="text-left rounded-2xl p-6 bg-[#102B30]/65 border border-[#29494D] hover:border-[#68C9CD] transition-colors flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                            Partner Program
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#68C9CD]" />
                        </div>
                        <h2 className="font-display text-lg font-bold text-[#F5FAFA]">
                          Referral Link &amp; Earning Planner
                        </h2>
                        <p className="text-xs text-[#9DBABC] mt-1 leading-relaxed">
                          Track people who register via your unique code and model retail
                          commission scenarios.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('quests')}
                      className="text-left rounded-2xl p-6 bg-[#102B30]/65 border border-[#29494D] hover:border-[#68C9CD] transition-colors flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                            Questing Hub
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#68C9CD]" />
                        </div>
                        <h2 className="font-display text-lg font-bold text-[#F5FAFA]">
                          Complete Quests &amp; Milestones
                        </h2>
                        <p className="text-xs text-[#9DBABC] mt-1 leading-relaxed">
                          Track onboarding, trading discipline, retail milestones, and
                          leadership contributions.
                        </p>
                      </div>
                    </button>
                  </div>

                  {memberProfile && isStarterActive && (
                    <div className="rounded-2xl p-6 bg-[#102B30]/85 border border-[#68C9CD] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                          SELF-TRADE ACTIVE · 100% ON-CHAIN DECENTRALIZED PROP FIRM
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#F5FAFA]">
                          Register &amp; Trade on Iceberg
                        </h2>
                        <p className="text-xs text-[#9DBABC] leading-relaxed max-w-2xl">
                          You will be redirected to{' '}
                          <strong className="text-[#F5FAFA]">iceberg.cash</strong> — a
                          100% on-chain, fully decentralized prop firm — using our official
                          registration link so your evaluation account stays linked.
                        </p>
                      </div>
                      {isTelegramEnv ? (
                        <button
                          type="button"
                          onClick={() => openExternalUrl(SITE_CONFIG.selfTradeProvider.referralUrl)}
                          className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs hover:bg-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Launch Iceberg</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <a
                          href={SITE_CONFIG.selfTradeProvider.referralUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs hover:bg-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Launch Iceberg</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  )}

                  {memberProfile && !isStarterActive && (
                    <div className="rounded-2xl p-6 bg-[#102B30]/75 border border-[#68C9CD]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                          STARTER ACTIVATION · {SITE_CONFIG.payment.network}
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#F5FAFA]">
                          Activate $5,000 Evaluation (50 USDC)
                        </h2>
                        <p className="text-xs text-[#9DBABC] mt-1">
                          {paymentClaims.some((c) => c.status === 'pending')
                            ? 'Your Arbitrum USDC transaction is pending admin verification to unlock your Iceberg redirect.'
                            : 'Send 50 USDC on Arbitrum One (ARB20) and submit your TX hash to unlock your Iceberg Self-Trade redirect.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('trading')}
                        className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs hover:bg-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Pay / Submit TX Hash</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="rounded-2xl p-6 bg-[#102B30]/50 border border-[#29494D] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#F5FAFA]">
                        Weekly 1-Hour Educational Support
                      </h2>
                      <p className="text-sm text-[#9DBABC] mt-1">
                        Session links and schedule updates are shared directly inside our
                        official Telegram channel.
                      </p>
                    </div>
                    <a
                      href={SITE_CONFIG.social.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Open Telegram</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </>
              )}

              {activeTab === 'trading' && (
                <div className="space-y-6">
                  <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/80 border border-[#29494D]">
                    <h1 className="font-display text-2xl font-bold text-[#F5FAFA] mb-2">
                      Trading Pathway Selection
                    </h1>
                    <p className="text-sm text-[#9DBABC] mb-6">
                      Choose between Self-Trade evaluation access or review the upcoming
                      Managed Trading pathway. Simulated balances cannot be withdrawn and
                      no live order execution occurs inside this interface.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => setSelectedPathway('self-trade')}
                        className={`text-left p-5 rounded-2xl border transition-colors ${
                          selectedPathway === 'self-trade'
                            ? 'bg-[#08191D] border-[#68C9CD]'
                            : 'bg-[#08191D]/50 border-[#29494D] hover:border-[#68C9CD]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-display text-lg font-bold text-[#F5FAFA]">
                            Self-Trade
                          </span>
                          <Check
                            className={`w-4 h-4 ${
                              selectedPathway === 'self-trade'
                                ? 'text-[#68C9CD]'
                                : 'text-transparent'
                            }`}
                          />
                        </div>
                        <p className="text-xs text-[#9DBABC] leading-relaxed">
                          Independent trading control on a $5,000 simulated evaluation
                          account ($50 one-time Starter package).
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedPathway('managed-trading')}
                        className={`text-left p-5 rounded-2xl border transition-colors ${
                          selectedPathway === 'managed-trading'
                            ? 'bg-[#08191D] border-[#68C9CD]'
                            : 'bg-[#08191D]/50 border-[#29494D] hover:border-[#68C9CD]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-display text-lg font-bold text-[#F5FAFA]">
                            Managed Trading
                          </span>
                          <Lock className="w-4 h-4 text-[#9DBABC]" />
                        </div>
                        <p className="text-xs text-[#9DBABC] leading-relaxed">
                          Coming Soon — Authorization Pending. Deposits and account
                          management are not active.
                        </p>
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl p-6 bg-[#102B30]/60 border border-[#29494D]">
                    <h2 className="font-display text-lg font-bold text-[#F5FAFA] mb-4">
                      Simulated Account Summary
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs text-[#9DBABC]">Simulated Balance</p>
                        <p className="font-mono-tabular text-lg font-bold text-[#68C9CD] mt-1">
                          ${metrics.evalBalance.toLocaleString('en-US')}.00
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#9DBABC]">Simulated Equity</p>
                        <p className="font-mono-tabular text-lg font-bold text-[#F5FAFA] mt-1">
                          ${metrics.evalEquity.toLocaleString('en-US')}.00
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#9DBABC]">Account Status</p>
                        <p className="text-sm font-medium text-[#F5FAFA] mt-1.5">
                          {isStarterActive ? 'Simulated Evaluation' : 'Not Activated'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-[#9DBABC]">Withdrawable Cash</p>
                        <p className="font-mono-tabular text-lg font-bold text-[#9DBABC] mt-1">
                          $0.00
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Self-Trade Iceberg Redirect Card */}
                  {selectedPathway === 'self-trade' && (
                    <div
                      className={`rounded-2xl p-6 sm:p-8 border space-y-4 ${
                        isStarterActive
                          ? 'bg-[#102B30]/85 border-[#68C9CD]'
                          : 'bg-[#102B30]/60 border-[#29494D]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                            SELF-TRADE EXECUTION PARTNER
                          </p>
                          <h2 className="font-display text-xl font-bold text-[#F5FAFA]">
                            {isStarterActive
                              ? 'Trade on Iceberg (100% On-Chain Prop Firm)'
                              : 'Iceberg Self-Trade Terminal Access'}
                          </h2>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#BDE9E7]">
                          {isStarterActive ? 'Unlocked' : 'Requires Starter Verification'}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#9DBABC] leading-relaxed">
                        Self-Trade members are redirected to{' '}
                        <strong className="text-[#F5FAFA]">iceberg.cash</strong>, a{' '}
                        <strong className="text-[#F5FAFA]">
                          100% on-chain, fully decentralized prop firm
                        </strong>
                        . Make sure you register using our official referral link below so
                        your trading account is properly linked.
                      </p>

                      {isStarterActive ? (
                        isTelegramEnv ? (
                          <button
                            type="button"
                            onClick={() =>
                              openExternalUrl(SITE_CONFIG.selfTradeProvider.referralUrl)
                            }
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors"
                          >
                            <span>Continue to iceberg.cash</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        ) : (
                          <a
                            href={SITE_CONFIG.selfTradeProvider.referralUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors"
                          >
                            <span>Continue to iceberg.cash</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </a>
                        )
                      ) : (
                        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D] text-xs text-[#9DBABC]">
                          <Lock className="w-4 h-4 text-[#68C9CD] shrink-0" />
                          <span>
                            Complete &amp; verify your 50 USDC-ARB20 Starter activation below
                            to unlock your Iceberg registration link.
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Starter USDC-ARB20 Activation Card */}
                  {!isStarterActive && (
                    <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/80 border border-[#68C9CD]/50 space-y-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                            STARTER ACTIVATION PAYMENT
                          </p>
                          <h2 className="font-display text-xl font-bold text-[#F5FAFA]">
                            Send {SITE_CONFIG.payment.amountUsd} {SITE_CONFIG.payment.asset} on{' '}
                            {SITE_CONFIG.payment.network}
                          </h2>
                        </div>
                        <span className="font-mono-tabular text-sm font-semibold text-[#68C9CD]">
                          50 USDC · One-time
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-[#08191D] border border-[#29494D] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wider text-[#9DBABC] mb-1">
                            Recipient Wallet ({SITE_CONFIG.payment.networkCode})
                          </p>
                          <p className="font-mono-tabular text-xs sm:text-sm text-[#F5FAFA] break-all">
                            {SITE_CONFIG.payment.address}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyWallet}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl bg-[#102B30] border border-[#29494D] hover:border-[#68C9CD] text-xs font-semibold text-[#BDE9E7] shrink-0"
                        >
                          {copiedWallet ? (
                            <>
                              <Check className="w-4 h-4 text-[#68C9CD]" />
                              <span>Copied Address</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Address</span>
                            </>
                          )}
                        </button>
                      </div>

                      <p className="text-xs text-[#9DBABC] leading-relaxed">
                        Send strictly <strong>USDC on Arbitrum One (ARB20)</strong> to avoid
                        lost funds. After transferring, paste your transaction hash below for
                        admin verification.
                      </p>

                      {memberProfile ? (
                        <form onSubmit={handleSubmitPaymentTx} className="space-y-3">
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input
                              type="text"
                              maxLength={120}
                              value={txHashInput}
                              onChange={(e) => setTxHashInput(e.target.value)}
                              placeholder="Paste Arbitrum TX Hash (0x...)"
                              className="flex-1 px-4 py-3 rounded-xl bg-[#08191D] border border-[#29494D] font-mono-tabular text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                            />
                            <button
                              type="submit"
                              disabled={txBusy}
                              className="min-h-[44px] px-5 py-3 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs hover:bg-[#BDE9E7] disabled:opacity-60 transition-colors whitespace-nowrap"
                            >
                              {txBusy ? 'Submitting...' : 'Submit TX Hash'}
                            </button>
                          </div>
                          {txError && (
                            <p className="text-xs text-rose-300" role="alert">
                              {txError}
                            </p>
                          )}
                          {txSuccess && (
                            <p className="text-xs text-[#68C9CD]" role="status">
                              {txSuccess}
                            </p>
                          )}
                        </form>
                      ) : (
                        <p className="text-xs text-[#BDE9E7]">
                          Sign in using the banner above first so your payment confirmation ties
                          to your account.
                        </p>
                      )}

                      {paymentClaims.length > 0 && (
                        <div className="pt-3 border-t border-[#29494D] space-y-2">
                          <p className="text-xs font-semibold text-[#9DBABC]">
                            Your Submitted Payment Confirmations
                          </p>
                          {paymentClaims.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D] text-xs"
                            >
                              <span className="font-mono-tabular text-[#F5FAFA] truncate">
                                {c.txHash}
                              </span>
                              <span
                                className={`font-mono-tabular uppercase shrink-0 ${
                                  c.status === 'verified'
                                    ? 'text-[#68C9CD]'
                                    : c.status === 'rejected'
                                    ? 'text-rose-300'
                                    : 'text-[#BDE9E7]'
                                }`}
                              >
                                {c.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'vip' && (
                <VipDashboardPanel
                  uid={user?.uid || null}
                  userEmail={user?.email || ''}
                  userDisplayName={user?.displayName || ''}
                  memberProfile={memberProfile}
                  connectedWalletAddress={connectedWalletAddress}
                  capturedRefCode={capturedRefCode}
                  vipAccount={vipAccount}
                  vipApplications={vipApplications}
                  vipPayouts={vipPayouts}
                  vipBriefings={vipBriefings}
                  sponsorReferrals={sponsorReferrals}
                  referralUrl={referralUrl}
                  telegramBotReferralUrl={telegramBotReferralUrl}
                  onApplicationCreated={(app) =>
                    setVipApplications((prev) => [app, ...prev])
                  }
                  onPayoutCreated={(payout) =>
                    setVipPayouts((prev) => [payout, ...prev])
                  }
                  onRequestAuth={handleQuickAffiliateSetup}
                />
              )}

              {activeTab === 'partners' && (
                <div className="space-y-6">
                  {/* Top Partner Summary Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="rounded-2xl p-5 bg-[#102B30]/75 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Verified Sales</p>
                      <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F5FAFA] mt-2">
                        {metrics.verifiedSales}
                      </p>
                    </div>
                    <div className="rounded-2xl p-5 bg-[#102B30]/75 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Available to Withdraw</p>
                      <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#68C9CD] mt-2">
                        ${availableCommissionUsd.toFixed(2)}
                      </p>
                    </div>
                    <div className="rounded-2xl p-5 bg-[#102B30]/75 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Unilevel Downline (L1–L5)</p>
                      <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#BDE9E7] mt-2">
                        {genealogyNodes.length}
                      </p>
                    </div>
                    <div className="rounded-2xl p-5 bg-[#102B30]/75 border border-[#29494D]">
                      <p className="text-xs text-[#9DBABC]">Current Rank</p>
                      <p className="font-display text-xl sm:text-2xl font-bold text-[#F5FAFA] mt-2">
                        {metrics.rank}
                      </p>
                    </div>
                  </div>

                  {/* Live Unique Referral Link Kit */}
                  <div className="rounded-2xl p-6 bg-[#102B30]/70 border border-[#29494D] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                          {memberProfile
                            ? `Your Website Referral Link (${memberProfile.referralCode})`
                            : 'Sign in above to receive your unique referral link'}
                        </p>
                        <p className="font-mono-tabular text-xs sm:text-sm text-[#F5FAFA] truncate">
                          {referralUrl || 'Not registered yet'}
                        </p>
                      </div>
                      {referralUrl && (
                        <button
                          type="button"
                          onClick={handleCopyReferral}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-xs font-semibold text-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
                        >
                          {copiedLink ? (
                            <>
                              <Check className="w-4 h-4 text-[#68C9CD]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    {telegramBotReferralUrl && (
                      <div className="pt-4 border-t border-[#29494D]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9DBABC] mb-1">
                            Telegram Bot Invite Link
                          </p>
                          <p className="font-mono-tabular text-xs text-[#BDE9E7] truncate">
                            {telegramBotReferralUrl}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyTelegramReferral}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-xs font-semibold text-[#BDE9E7] transition-colors whitespace-nowrap shrink-0"
                        >
                          {copiedTgLink ? (
                            <>
                              <Check className="w-4 h-4 text-[#68C9CD]" />
                              <span>Copied Bot Link</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-3.5 h-3.5" />
                              <span>Copy Bot Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* What You Can Earn If You Do This / Do That */}
                  <div className="rounded-2xl p-6 sm:p-7 bg-[#102B30]/80 border border-[#29494D] space-y-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                        ACTION-TO-EARNINGS PLANNER
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F5FAFA]">
                        What you can earn by taking action
                      </h2>
                      <p className="text-xs text-[#9DBABC] mt-1">
                        Select an action path or adjust personal verified retail sales to
                        see direct commissions and program milestones unlocked.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {EARNING_SCENARIOS.map((sc) => {
                        const active = sc.id === selectedScenarioId;
                        return (
                          <button
                            key={sc.id}
                            type="button"
                            onClick={() => {
                              setSelectedScenarioId(sc.id);
                              setScenarioSales(sc.salesCount);
                            }}
                            className={`text-left p-4 rounded-xl border transition-colors ${
                              active
                                ? 'bg-[#08191D] border-[#68C9CD]'
                                : 'bg-[#08191D]/55 border-[#29494D] hover:border-[#68C9CD]/50'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold text-[#F5FAFA]">
                                {sc.actionTitle}
                              </span>
                              <span className="font-mono-tabular text-xs font-semibold text-[#68C9CD]">
                                ${sc.directCommissionUsd}
                              </span>
                            </div>
                            <p className="text-xs text-[#9DBABC] mt-1">
                              {sc.actionSubtitle}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-5 rounded-xl bg-[#08191D] border border-[#29494D] space-y-4">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="miniapp-sales-slider"
                          className="text-xs sm:text-sm font-medium text-[#F5FAFA]"
                        >
                          Personal verified $50 Starter sales
                        </label>
                        <span className="font-mono-tabular text-lg font-bold text-[#68C9CD]">
                          {scenarioSales} sales → ${scenarioGrossCommission} USD
                        </span>
                      </div>
                      <input
                        id="miniapp-sales-slider"
                        type="range"
                        min={0}
                        max={50}
                        step={1}
                        value={scenarioSales}
                        onChange={(e) => setScenarioSales(Number(e.target.value))}
                        className="w-full aqua-slider"
                      />

                      <div className="pt-2 border-t border-[#29494D]/70 space-y-2">
                        <p className="text-xs font-semibold text-[#BDE9E7]">
                          Included Outcomes · {activeScenario.rankDirection}
                        </p>
                        {activeScenario.unlocks.map((u) => (
                          <div
                            key={u}
                            className="flex items-start gap-2 text-xs text-[#9DBABC]"
                          >
                            <Check className="w-3.5 h-3.5 text-[#68C9CD] shrink-0 mt-0.5" />
                            <span>{u}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Commission Withdrawal Request Card ($10 Min · USDC-ARB20) */}
                  <div className="rounded-2xl p-6 sm:p-7 bg-[#102B30]/80 border border-[#68C9CD]/45 space-y-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD] mb-1">
                          PARTNER PAYOUTS · {SITE_CONFIG.payment.networkCode}
                        </p>
                        <h2 className="font-display text-xl font-bold text-[#F5FAFA]">
                          Commission Withdrawal Request
                        </h2>
                        <p className="text-xs text-[#9DBABC] mt-1">
                          Minimum withdrawal is <strong>${MIN_WITHDRAWAL_USD}.00 USD</strong>,
                          settled in USDC on Arbitrum One (ARB20).
                        </p>
                      </div>
                      <div className="text-right font-mono-tabular">
                        <p className="text-[11px] text-[#9DBABC]">Available Balance</p>
                        <p className="text-2xl font-bold text-[#68C9CD]">
                          ${availableCommissionUsd.toFixed(2)}
                        </p>
                        <p className="text-[11px] text-[#9DBABC]">
                          Earned ${metrics.directCommission}.00 · Reserved/Paid $
                          {reservedWithdrawalUsd.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {memberProfile ? (
                      <form onSubmit={handleSubmitWithdrawal} className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <div className="sm:col-span-4 relative">
                            <input
                              type="number"
                              min={MIN_WITHDRAWAL_USD}
                              step="0.01"
                              value={withdrawAmountInput}
                              onChange={(e) => setWithdrawAmountInput(e.target.value)}
                              placeholder={`Min $${MIN_WITHDRAWAL_USD}`}
                              aria-label="Withdrawal amount in USD"
                              className="w-full px-4 py-3 pr-14 rounded-xl bg-[#08191D] border border-[#29494D] font-mono-tabular text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setWithdrawAmountInput(
                                  String(Math.max(MIN_WITHDRAWAL_USD, availableCommissionUsd))
                                )
                              }
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#68C9CD] hover:underline"
                            >
                              MAX
                            </button>
                          </div>
                          <input
                            type="text"
                            maxLength={42}
                            value={withdrawWalletInput}
                            onChange={(e) => setWithdrawWalletInput(e.target.value)}
                            placeholder="Your Arbitrum USDC-ARB20 Wallet (0x...)"
                            aria-label="Your Arbitrum USDC-ARB20 wallet address"
                            className="sm:col-span-5 px-4 py-3 rounded-xl bg-[#08191D] border border-[#29494D] font-mono-tabular text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                          />
                          <button
                            type="submit"
                            disabled={withdrawBusy || availableCommissionUsd < MIN_WITHDRAWAL_USD}
                            className="sm:col-span-3 min-h-[44px] px-4 py-3 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs hover:bg-[#BDE9E7] disabled:opacity-50 transition-colors whitespace-nowrap"
                          >
                            {withdrawBusy ? 'Submitting...' : `Withdraw ($${MIN_WITHDRAWAL_USD}+)`}
                          </button>
                        </div>

                        {availableCommissionUsd < MIN_WITHDRAWAL_USD && (
                          <p className="text-[11px] text-[#9DBABC]">
                            Earn at least ${MIN_WITHDRAWAL_USD}.00 in verified commissions
                            (1 verified Starter referral) to unlock withdrawal requests.
                          </p>
                        )}
                        {withdrawError && (
                          <p className="text-xs text-rose-300" role="alert">
                            {withdrawError}
                          </p>
                        )}
                        {withdrawSuccess && (
                          <p className="text-xs text-[#68C9CD]" role="status">
                            {withdrawSuccess}
                          </p>
                        )}
                      </form>
                    ) : (
                      <p className="text-xs text-[#BDE9E7]">
                        Sign in using the registration card above to request commission withdrawals.
                      </p>
                    )}

                    {withdrawalRequests.length > 0 && (
                      <div className="pt-3 border-t border-[#29494D] space-y-2">
                        <p className="text-xs font-semibold text-[#9DBABC]">
                          Your Withdrawal History
                        </p>
                        {withdrawalRequests.map((req) => (
                          <div
                            key={req.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D] text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-mono-tabular font-semibold text-[#F5FAFA]">
                                ${Number(req.amountUsd).toFixed(2)} {req.network}
                              </span>
                              <span className="text-[#9DBABC] ml-2 font-mono-tabular">
                                → {formatShortWallet(req.walletAddress)}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              {req.payoutTxHash && /^0x[a-fA-F0-9]{64}$/.test(req.payoutTxHash) && (
                                <a
                                  href={`https://arbiscan.io/tx/${req.payoutTxHash}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#68C9CD] hover:underline"
                                >
                                  <span>TX</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </a>
                              )}
                              <span
                                className={`font-mono-tabular uppercase ${
                                  req.status === 'paid'
                                    ? 'text-[#68C9CD]'
                                    : req.status === 'rejected'
                                    ? 'text-rose-300'
                                    : 'text-[#BDE9E7]'
                                }`}
                              >
                                {req.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Unilevel Marketing Pipeline & 5-Level Genealogy */}
                  <div className="rounded-2xl p-6 sm:p-7 bg-[#102B30]/65 border border-[#29494D] space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <GitBranch className="w-4 h-4 text-[#68C9CD]" />
                        <div>
                          <h2 className="font-display text-lg sm:text-xl font-bold text-[#F5FAFA]">
                            Unilevel Pipeline &amp; Genealogy (Levels 1–5)
                          </h2>
                          <p className="text-xs text-[#9DBABC]">
                            Live multi-level downline tree and conversion stages across your network.
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-tabular text-[#68C9CD]">
                        L1 Direct Active · L2–L5 Tracking Live
                      </span>
                    </div>

                    {/* Pipeline Stages */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D]">
                        <p className="text-[11px] text-[#9DBABC]">Registered Free</p>
                        <p className="font-mono-tabular text-xl font-bold text-[#F5FAFA] mt-1">
                          {genealogyNodes.filter((n) => n.status === 'registered').length}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D]">
                        <p className="text-[11px] text-[#9DBABC]">Pending Activation</p>
                        <p className="font-mono-tabular text-xl font-bold text-[#BDE9E7] mt-1">
                          {
                            genealogyNodes.filter((n) => n.status === 'pending_verification')
                              .length
                          }
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#08191D] border border-[#68C9CD]/40">
                        <p className="text-[11px] text-[#9DBABC]">Verified Starter ($50)</p>
                        <p className="font-mono-tabular text-xl font-bold text-[#68C9CD] mt-1">
                          {genealogyNodes.filter((n) => n.status === 'verified').length}
                        </p>
                      </div>
                    </div>

                    {/* 5-Level Attribution Tier Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {NETWORK_LEVELS.map((lvl) => {
                        const countForLevel =
                          lvl.level === 0
                            ? sponsorReferrals.length
                            : genealogyNodes.filter((n) => n.level === lvl.level).length;
                        return (
                          <div
                            key={lvl.id}
                            className="p-4 rounded-xl bg-[#08191D] border border-[#29494D] flex items-center justify-between gap-3"
                          >
                            <div>
                              <p className="font-display text-sm font-bold text-[#F5FAFA]">
                                {lvl.label}{' '}
                                {lvl.level > 0 && (
                                  <span className="font-mono-tabular text-xs font-normal text-[#68C9CD]">
                                    ({countForLevel})
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#9DBABC]">{lvl.role}</p>
                            </div>
                            <span
                              className={`font-mono-tabular text-[11px] ${
                                lvl.level === 0 ? 'text-[#68C9CD]' : 'text-[#9DBABC]'
                              }`}
                            >
                              {lvl.status}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Interactive Level Filter + Genealogy Tree */}
                    <div className="space-y-3 pt-2 border-t border-[#29494D]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                          Genealogy Tree View
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {([0, 1, 2, 3, 4, 5] as const).map((lvl) => {
                            const count =
                              lvl === 0
                                ? genealogyNodes.length
                                : genealogyNodes.filter((n) => n.level === lvl).length;
                            const active = selectedLevelFilter === lvl;
                            return (
                              <button
                                key={lvl}
                                type="button"
                                onClick={() => setSelectedLevelFilter(lvl)}
                                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono-tabular transition-colors ${
                                  active
                                    ? 'bg-[#68C9CD] text-[#08191D] font-semibold'
                                    : 'bg-[#08191D] border border-[#29494D] text-[#9DBABC] hover:text-[#F5FAFA]'
                                }`}
                              >
                                {lvl === 0 ? `All (${count})` : `L${lvl} (${count})`}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {genealogyNodes.filter(
                        (n) => selectedLevelFilter === 0 || n.level === selectedLevelFilter
                      ).length === 0 ? (
                        <div className="py-8 text-center text-xs sm:text-sm text-[#9DBABC] rounded-xl bg-[#08191D]/60 border border-[#29494D]">
                          No members in{' '}
                          {selectedLevelFilter === 0
                            ? 'your unilevel network yet'
                            : `Level ${selectedLevelFilter} yet`}
                          . Share your referral link to build your Level 1–5 genealogy.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {genealogyNodes
                            .filter(
                              (n) =>
                                selectedLevelFilter === 0 || n.level === selectedLevelFilter
                            )
                            .map((node) => (
                              <div
                                key={node.referredUid}
                                style={{ marginLeft: `${(node.level - 1) * 12}px` }}
                                className="p-3.5 rounded-xl bg-[#08191D] border border-[#29494D] flex items-center justify-between gap-4 text-xs sm:text-sm"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span className="px-2 py-1 rounded-md bg-[#102B30] border border-[#68C9CD]/40 font-mono-tabular text-[11px] font-semibold text-[#68C9CD] shrink-0">
                                    L{node.level}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-medium text-[#F5FAFA] truncate">
                                      {node.referredName}
                                    </p>
                                    <p className="font-mono-tabular text-[11px] text-[#9DBABC] truncate">
                                      Sponsor: {node.sponsorCode} ·{' '}
                                      {node.packagePurchased === 'starter_50'
                                        ? 'Starter ($50)'
                                        : 'Free Affiliate'}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="font-mono-tabular font-semibold text-[#68C9CD]">
                                    {node.level === 1 ? `$${node.commissionUsd}.00` : 'Tracked'}
                                  </p>
                                  <p className="text-[11px] font-mono-tabular text-[#9DBABC] uppercase">
                                    {node.status}
                                  </p>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'quests' && (
                <div className="space-y-6">
                  <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/80 border border-[#29494D]">
                    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                      <div>
                        <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#68C9CD] mb-1">
                          {questLevel}
                        </p>
                        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F5FAFA]">
                          Ecosystem Quests
                        </h1>
                      </div>

                      <button
                        type="button"
                        onClick={resetQuests}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#29494D] bg-[#08191D] text-xs font-medium text-[#9DBABC] hover:text-[#F5FAFA] hover:border-[#68C9CD] transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Quests</span>
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#9DBABC] mb-2">
                      <span>
                        {activeQuestList.length} of {QUEST_ITEMS.length} completed
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#68C9CD]">
                        {earnedXp} / {totalXp} XP ({xpProgress}%)
                      </span>
                    </div>

                    <div className="h-2.5 w-full rounded-full bg-[#08191D] border border-[#29494D] overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{ width: `${xpProgress}%` }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full bg-gradient-to-r from-[#68C9CD] to-[#BDE9E7]"
                      />
                    </div>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2"
                    role="group"
                    aria-label="Filter quests by category"
                  >
                    {(
                      [
                        { id: 'all', label: 'All Quests' },
                        { id: 'onboarding', label: 'Onboarding' },
                        { id: 'trading', label: 'Trading' },
                        { id: 'partner', label: 'Partner' },
                        { id: 'leadership', label: 'Leadership' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setQuestFilter(cat.id)}
                        className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors ${
                          questFilter === cat.id
                            ? 'bg-[#68C9CD] text-[#08191D]'
                            : 'bg-[#102B30]/70 border border-[#29494D] text-[#9DBABC] hover:text-[#F5FAFA]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="space-y-3">
                    {filteredQuests.map((quest) => {
                      const isDone = activeQuestList.includes(quest.id);
                      return (
                        <div
                          key={quest.id}
                          className={`rounded-2xl p-5 border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            isDone
                              ? 'bg-[#102B30]/85 border-[#68C9CD]/75'
                              : 'bg-[#102B30]/55 border-[#29494D]'
                          }`}
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tabular text-[#68C9CD]">
                              <span className="uppercase">{quest.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{quest.rewardLabel}</span>
                            </div>
                            <h2 className="font-display text-base sm:text-lg font-bold text-[#F5FAFA]">
                              {quest.title}
                            </h2>
                            <p className="text-xs sm:text-sm text-[#9DBABC] leading-relaxed">
                              {quest.actionSummary}
                            </p>
                            {quest.commissionNote && (
                              <p className="text-xs text-[#BDE9E7] pt-1 flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-[#68C9CD] shrink-0" />
                                <span>{quest.commissionNote}</span>
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleQuest(quest.id)}
                            className={`min-h-[44px] px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
                              isDone
                                ? 'bg-[#08191D] border border-[#68C9CD] text-[#68C9CD]'
                                : 'bg-[#68C9CD] text-[#08191D] hover:bg-[#BDE9E7]'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <Check className="w-4 h-4" />
                                <span>Completed</span>
                              </>
                            ) : (
                              <span>Mark Complete</span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'leadership' && (
                <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/75 border border-[#29494D]">
                  <h1 className="font-display text-2xl font-bold text-[#F5FAFA] mb-2">
                    Leadership Progression
                  </h1>
                  <p className="text-sm text-[#9DBABC] mb-6">
                    Current status: <strong className="text-[#F5FAFA]">{metrics.rank}</strong>.
                    Progression reflects verified retail productivity and genuine
                    leadership contributions.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {LEADERSHIP_RANKS.map((rank) => {
                      const isCurrent = rank.name === metrics.rank;
                      return (
                        <div
                          key={rank.id}
                          className={`p-5 rounded-2xl border ${
                            isCurrent
                              ? 'bg-[#08191D] border-[#68C9CD]'
                              : 'bg-[#08191D]/55 border-[#29494D]'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-display text-lg font-bold text-[#F5FAFA]">
                              {rank.name}
                            </span>
                            <span className="font-mono-tabular text-xs text-[#68C9CD]">
                              {isCurrent ? 'Current' : `Tier 0${rank.tier}`}
                            </span>
                          </div>
                          <p className="text-xs text-[#9DBABC] leading-relaxed">
                            {rank.focus}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeTab === 'support' && (
                <div className="space-y-6">
                  <div className="rounded-2xl p-6 sm:p-8 bg-[#102B30]/75 border border-[#29494D]">
                    <div className="flex items-center gap-3 mb-3">
                      <Calendar className="w-5 h-5 text-[#68C9CD]" aria-hidden="true" />
                      <h1 className="font-display text-2xl font-bold text-[#F5FAFA]">
                        Weekly Support &amp; Community
                      </h1>
                    </div>
                    <p className="text-sm text-[#9DBABC] leading-relaxed mb-6">
                      Join our weekly one-hour group educational sessions for market
                      structure breakdowns, risk discipline coaching, and community updates.
                    </p>
                    <a
                      href={SITE_CONFIG.social.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 min-h-[46px] rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>Join Official Telegram Channel</span>
                    </a>
                  </div>

                  <div className="rounded-2xl p-6 bg-[#102B30]/55 border border-[#29494D] space-y-3 text-sm text-[#9DBABC]">
                    <h2 className="font-display text-lg font-bold text-[#F5FAFA]">
                      Quick Help
                    </h2>
                    <p>
                      Need clarification on simulated evaluation rules, affiliate
                      eligibility, or Managed Trading release updates? Review the FAQ and
                      Disclosures on the main site or message our moderators inside
                      Telegram.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mini App navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#08191D]/95 backdrop-blur-md border-t border-[#29494D] grid grid-cols-7 items-center px-1"
      >
        {MINI_APP_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const isVipTab = tab.id === 'vip';
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                active
                  ? isVipTab
                    ? 'text-[#E6C67A]'
                    : 'text-[#68C9CD]'
                  : isVipTab
                  ? 'text-[#E6C67A]/75'
                  : 'text-[#9DBABC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium mt-1 whitespace-nowrap">
                {tab.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
