import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  Newspaper,
  Send,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTelegramWebApp } from '../hooks/useTelegramWebApp';
import {
  discoverEvmWallets,
  Eip1193Provider,
  EvmWalletOption,
} from '../lib/evmWallet';
import {
  fetchUserVipApplications,
  fetchVipAccount,
  submitVipApplication,
  VipAccountDoc,
  VipApplicationDoc,
  VipExperienceLevel,
} from '../services/firestoreService';

interface VipSectionProps {
  onOpenVipDashboard: () => void;
}

const EXPERIENCE_LEVELS: VipExperienceLevel[] = [
  'Active Trader',
  'Capital Partner',
  'Community Leader',
];

const VIP_PRIVILEGES = [
  {
    icon: ShieldCheck,
    title: 'Capital Infusion & Return Ledger',
    detail:
      'Dedicated cycle tracking for principal allocation, realized percentage yield, and transparent payout records.',
  },
  {
    icon: Clock,
    title: 'Live Payout Countdown & Priority Settlement',
    detail:
      'Real-time countdown to your scheduled settlement window with direct Arbitrum USDC-ARB20 payout requests.',
  },
  {
    icon: Users,
    title: 'Private Circle Invites & Attribution',
    detail:
      'Share exclusive VIP invite links and monitor verified private partner introductions from one desk.',
  },
  {
    icon: Newspaper,
    title: 'Market Highlights & Internal Desk Briefs',
    detail:
      'Curated liquidity structure notes, macro positioning commentary, and private ecosystem briefings.',
  },
];

export const VipSection: React.FC<VipSectionProps> = ({ onOpenVipDashboard }) => {
  const {
    user,
    memberProfile,
    capturedRefCode,
    connectedWalletAddress,
    signInWithGoogle,
    signInWithTelegram,
    signInWithEvmWallet,
    completeRegistration,
  } = useAuth();
  const { isTelegramEnv, tgUser, initData } = useTelegramWebApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [intendedInfusionUsd, setIntendedInfusionUsd] = useState('5000');
  const [experienceLevel, setExperienceLevel] =
    useState<VipExperienceLevel>('Capital Partner');
  const [inviteCode, setInviteCode] = useState(capturedRefCode || '');
  const [notes, setNotes] = useState('');

  const [existingApps, setExistingApps] = useState<VipApplicationDoc[]>([]);
  const [vipAccount, setVipAccount] = useState<VipAccountDoc | null>(null);
  const [walletOptions, setWalletOptions] = useState<EvmWalletOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedApp, setSubmittedApp] = useState<VipApplicationDoc | null>(null);

  useEffect(() => {
    if (memberProfile) {
      setFullName((prev) => prev || memberProfile.displayName || '');
      setEmail((prev) => prev || memberProfile.email || '');
      setTelegramHandle((prev) => prev || memberProfile.telegramHandle || '');
    } else if (user) {
      setFullName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user, memberProfile]);

  useEffect(() => {
    if (tgUser?.username) {
      setTelegramHandle((prev) => prev || `@${tgUser.username}`);
    }
  }, [tgUser]);

  useEffect(() => {
    if (connectedWalletAddress) {
      setWalletAddress((prev) => prev || connectedWalletAddress);
    }
  }, [connectedWalletAddress]);

  useEffect(() => {
    if (capturedRefCode) {
      setInviteCode((prev) => prev || capturedRefCode);
    }
  }, [capturedRefCode]);

  useEffect(() => {
    if (!user) {
      setExistingApps([]);
      setVipAccount(null);
      return;
    }
    fetchUserVipApplications(user.uid)
      .then((apps) => setExistingApps(apps))
      .catch(() => {});
    fetchVipAccount(user.uid)
      .then((acc) => setVipAccount(acc))
      .catch(() => {});
  }, [user]);

  const handleWalletQuickConnect = async (selectedProvider?: Eip1193Provider) => {
    setErrorMsg('');
    setAuthBusy(true);
    try {
      let provider = selectedProvider;
      if (!provider) {
        const detected = await discoverEvmWallets();
        if (detected.length > 1) {
          setWalletOptions(detected);
          setAuthBusy(false);
          return;
        }
        provider = detected[0]?.provider;
      }
      setWalletOptions([]);
      const { user: walletUser, address } = await signInWithEvmWallet(provider);
      setWalletAddress(address);
      if (!fullName) setFullName(walletUser.displayName || 'VIP Applicant');
      if (!email) setEmail(`${address.toLowerCase()}@wallet.quidproquo.local`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to connect EVM wallet.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      let currentUser = user;
      if (!currentUser) {
        if (isTelegramEnv && initData) {
          currentUser = await signInWithTelegram(initData);
        } else {
          currentUser = await signInWithGoogle();
        }
      }
      if (!currentUser) {
        throw new Error('Sign in with Google, Telegram, or EVM Wallet to submit your VIP application.');
      }

      const resolvedName =
        fullName.trim() || currentUser.displayName || 'VIP Applicant';
      const resolvedEmail =
        email.trim() ||
        currentUser.email ||
        (walletAddress.trim()
          ? `${walletAddress.trim().toLowerCase()}@wallet.quidproquo.local`
          : `${currentUser.uid}@telegram.quidproquo.local`);

      if (!memberProfile) {
        await completeRegistration({
          displayName: resolvedName,
          email: resolvedEmail,
          telegramHandle: telegramHandle.trim(),
          walletAddress: walletAddress.trim(),
          accountType: 'affiliate',
          pathway: 'self-trade',
          sponsorCodeOverride: inviteCode.trim() || capturedRefCode,
        });
      }

      const created = await submitVipApplication({
        uid: currentUser.uid,
        fullName: resolvedName,
        email: resolvedEmail,
        telegramHandle,
        walletAddress,
        intendedInfusionUsd: Number(intendedInfusionUsd),
        experienceLevel,
        inviteCode,
        notes,
      });

      setSubmittedApp(created);
      setExistingApps((prev) => [created, ...prev]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit VIP application.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const latestApplication = submittedApp || existingApps[0] || null;
  const isVipActive = vipAccount?.status === 'active';

  return (
    <section
      id="vip"
      className="py-24 sm:py-32 bg-gradient-to-b from-[#08191D] via-[#061114] to-[#08191D] border-t border-[#E6C67A]/20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Narrative Column */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.22em] uppercase text-[#E6C67A] mb-4">
                <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>PRIVATE RESERVE · THIRD PATHWAY</span>
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#FAF7F0] leading-[1.08]">
                Reserved for{' '}
                <span className="text-[#E6C67A]">high-conviction</span> partners.
              </h2>
              <p className="text-base text-[#D6C391]/85 leading-relaxed mt-5">
                Beyond independent prop evaluations, quidproquo. VIP Reserve provides
                vetted partners with a dedicated capital infusion ledger, real-time
                settlement countdowns, priority USDC-ARB20 disbursements, and private
                desk intelligence.
              </p>
            </div>

            <div className="space-y-5 pt-2 border-t border-[#E6C67A]/20">
              {VIP_PRIVILEGES.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#0C191D] border border-[#E6C67A]/35 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#E6C67A]" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-[#FAF7F0]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#9DBABC] leading-relaxed mt-1">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenVipDashboard}
                className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#0C191D] border border-[#E6C67A]/55 text-[#E6C67A] hover:bg-[#E6C67A] hover:text-[#081316] font-semibold text-sm transition-colors"
              >
                <Crown className="w-4 h-4" />
                <span>{isVipActive ? 'Enter VIP Reserve Desk' : 'Preview VIP Portal'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#9DBABC] font-mono-tabular">
                Direct route: /vip
              </span>
            </div>
          </div>

          {/* Right Application Column */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl p-7 sm:p-10 bg-gradient-to-b from-[#0D1C20] to-[#071114] border border-[#E6C67A]/35 shadow-[0_24px_80px_rgba(0,0,0,0.45)] space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E6C67A]/20">
                <div>
                  <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#E6C67A] mb-1">
                    VIP ALLOCATION DOSSIER
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF7F0]">
                    Apply for VIP Reserve Access
                  </h3>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-mono-tabular text-[#D6C391]">
                  <Lock className="w-3.5 h-3.5 text-[#E6C67A]" />
                  <span>Manual Concierge Review</span>
                </div>
              </div>

              {isVipActive ? (
                <div className="p-6 rounded-2xl bg-[#081417] border border-[#E6C67A]/50 space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#E6C67A] shrink-0" />
                    <div>
                      <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E6C67A]">
                        {vipAccount.tierName} · Active
                      </p>
                      <h4 className="font-display text-xl font-bold text-[#FAF7F0]">
                        Your VIP Reserve portal is unlocked
                      </h4>
                    </div>
                  </div>
                  <p className="text-sm text-[#D6C391]/90 leading-relaxed">
                    Access your live capital infusion metrics, return percentage, payout
                    countdown clock, payout requests, private invites, and market briefings
                    inside the VIP Reserve Desk.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenVipDashboard}
                    className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[46px] rounded-xl bg-[#E6C67A] text-[#081316] font-semibold text-sm hover:bg-[#F3DC9B] transition-colors"
                  >
                    <span>Open VIP Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : latestApplication && submittedApp ? (
                <div className="p-6 rounded-2xl bg-[#081417] border border-[#E6C67A]/45 space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#E6C67A] shrink-0" />
                    <div>
                      <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E6C67A]">
                        Application Received · {latestApplication.status}
                      </p>
                      <h4 className="font-display text-xl font-bold text-[#FAF7F0]">
                        Dossier Submitted for Concierge Review
                      </h4>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-mono-tabular">
                    <div className="p-3 rounded-xl bg-[#0D1C20] border border-[#E6C67A]/20">
                      <p className="text-[#9DBABC]">Intended Infusion</p>
                      <p className="text-base font-bold text-[#E6C67A] mt-1">
                        ${latestApplication.intendedInfusionUsd.toLocaleString('en-US')}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0D1C20] border border-[#E6C67A]/20">
                      <p className="text-[#9DBABC]">Telegram</p>
                      <p className="text-sm font-semibold text-[#FAF7F0] mt-1 truncate">
                        {latestApplication.telegramHandle}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0D1C20] border border-[#E6C67A]/20">
                      <p className="text-[#9DBABC]">Settlement Network</p>
                      <p className="text-sm font-semibold text-[#FAF7F0] mt-1">
                        USDC-ARB20
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={onOpenVipDashboard}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#E6C67A] text-[#081316] font-semibold text-xs hover:bg-[#F3DC9B]"
                    >
                      <span>View Application Status in VIP Portal</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedApp(null)}
                      className="px-4 py-2.5 min-h-[44px] rounded-xl border border-[#29494D] text-xs text-[#9DBABC] hover:text-[#FAF7F0]"
                    >
                      Submit Another Update
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitApplication} className="space-y-4">
                  {!user && (
                    <div className="p-4 rounded-2xl bg-[#081417] border border-[#E6C67A]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-[#D6C391]">
                        Verify identity via Google, Telegram, or EVM Wallet before submitting:
                      </p>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => handleWalletQuickConnect()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#0D1C20] border border-[#E6C67A]/45 text-xs font-semibold text-[#E6C67A] hover:bg-[#E6C67A] hover:text-[#081316] transition-colors"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                          <span>{authBusy ? 'Connecting...' : 'EVM Wallet'}</span>
                        </button>
                        {isTelegramEnv && initData && (
                          <button
                            type="button"
                            onClick={() => signInWithTelegram(initData).catch((err) => setErrorMsg(err.message))}
                            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl bg-[#68C9CD] text-[#08191D] text-xs font-semibold"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Telegram</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {walletOptions.length > 1 && (
                    <div className="flex flex-wrap gap-2 p-3 rounded-xl bg-[#081417] border border-[#E6C67A]/25">
                      {walletOptions.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleWalletQuickConnect(opt.provider)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0D1C20] border border-[#E6C67A]/35 text-xs text-[#FAF7F0]"
                        >
                          <Wallet className="w-3.5 h-3.5 text-[#E6C67A]" />
                          <span>{opt.name}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="vip-full-name"
                        className="block text-xs font-medium text-[#D6C391] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="vip-full-name"
                        type="text"
                        required
                        maxLength={80}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Juan Dela Cruz"
                        className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="vip-email"
                        className="block text-xs font-medium text-[#D6C391] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="vip-email"
                        type="email"
                        required
                        maxLength={120}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="partner@domain.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="vip-telegram"
                        className="block text-xs font-medium text-[#D6C391] mb-1.5"
                      >
                        Telegram @Handle (Concierge Contact) *
                      </label>
                      <input
                        id="vip-telegram"
                        type="text"
                        required
                        maxLength={64}
                        value={telegramHandle}
                        onChange={(e) => setTelegramHandle(e.target.value)}
                        placeholder="@yourhandle"
                        className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="vip-infusion"
                        className="block text-xs font-medium text-[#D6C391] mb-1.5"
                      >
                        Intended Capital Infusion (USD · Min $500) *
                      </label>
                      <input
                        id="vip-infusion"
                        type="number"
                        required
                        min={500}
                        max={10000000}
                        step="100"
                        value={intendedInfusionUsd}
                        onChange={(e) => setIntendedInfusionUsd(e.target.value)}
                        placeholder="5000"
                        className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] font-mono-tabular text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="vip-wallet"
                        className="block text-xs font-medium text-[#D6C391]"
                      >
                        Arbitrum USDC-ARB20 Payout Wallet (0x...) *
                      </label>
                      {!walletAddress && (
                        <button
                          type="button"
                          onClick={() => handleWalletQuickConnect()}
                          className="text-[11px] font-medium text-[#E6C67A] hover:underline"
                        >
                          Connect Wallet to Autofill
                        </button>
                      )}
                    </div>
                    <input
                      id="vip-wallet"
                      type="text"
                      required
                      maxLength={42}
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder="0x..."
                      className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] font-mono-tabular text-xs sm:text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="vip-profile"
                        className="block text-xs font-medium text-[#D6C391] mb-1.5"
                      >
                        Partner Profile *
                      </label>
                      <select
                        id="vip-profile"
                        value={experienceLevel}
                        onChange={(e) =>
                          setExperienceLevel(e.target.value as VipExperienceLevel)
                        }
                        className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
                      >
                        {EXPERIENCE_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="vip-invite-code"
                        className="block text-xs font-medium text-[#D6C391] mb-1.5"
                      >
                        VIP Invite / Sponsor Code (Optional)
                      </label>
                      <input
                        id="vip-invite-code"
                        type="text"
                        maxLength={20}
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                        placeholder="QPQ..."
                        className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] font-mono-tabular text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="vip-notes"
                      className="block text-xs font-medium text-[#D6C391] mb-1.5"
                    >
                      Allocation Horizon &amp; Liquidity Notes (Optional)
                    </label>
                    <textarea
                      id="vip-notes"
                      rows={3}
                      maxLength={500}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred settlement cadence, trading desk goals, or group allocation details..."
                      className="w-full px-4 py-3 rounded-xl bg-[#071114] border border-[#29494D] text-sm text-[#FAF7F0] placeholder:text-[#9DBABC]/45 focus:outline-none focus:border-[#E6C67A] resize-none"
                    />
                  </div>

                  {existingApps.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-[#081417] border border-[#E6C67A]/25 text-xs text-[#D6C391] flex items-center justify-between gap-3">
                      <span>
                        Latest VIP dossier status:{' '}
                        <strong className="uppercase text-[#E6C67A]">
                          {existingApps[0].status}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={onOpenVipDashboard}
                        className="text-[#E6C67A] font-semibold hover:underline"
                      >
                        Open Portal
                      </button>
                    </div>
                  )}

                  {errorMsg && (
                    <p className="text-xs text-rose-300" role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#E6C67A] text-[#081316] font-semibold text-sm hover:bg-[#F3DC9B] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Crown className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Submitting VIP Application...'
                        : user
                        ? 'Submit VIP Reserve Application'
                        : 'Verify Identity & Submit Application'}
                    </span>
                  </button>

                  <p className="text-[11px] text-[#9DBABC] leading-relaxed">
                    VIP Reserve admission requires private vetting and compliance review.
                    Target returns and settlement windows reflect execution performance and
                    are never guaranteed.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
