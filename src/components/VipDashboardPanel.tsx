import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Crown,
  Newspaper,
  Send,
  ShieldCheck,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { formatShortWallet } from '../lib/evmWallet';
import {
  MemberProfile,
  ReferralRecord,
  submitVipApplication,
  submitVipPayoutRequest,
  VipAccountDoc,
  VipApplicationDoc,
  VipBriefingCategory,
  VipBriefingDoc,
  VipExperienceLevel,
  VipPayoutRequestDoc,
  VipPayoutType,
} from '../services/firestoreService';

interface VipDashboardPanelProps {
  uid: string | null;
  userEmail: string;
  userDisplayName: string;
  memberProfile: MemberProfile | null;
  connectedWalletAddress: string;
  capturedRefCode: string;
  vipAccount: VipAccountDoc | null;
  vipApplications: VipApplicationDoc[];
  vipPayouts: VipPayoutRequestDoc[];
  vipBriefings: VipBriefingDoc[];
  sponsorReferrals: ReferralRecord[];
  referralUrl: string;
  telegramBotReferralUrl: string;
  onApplicationCreated: (app: VipApplicationDoc) => void;
  onPayoutCreated: (payout: VipPayoutRequestDoc) => void;
  onRequestAuth: () => Promise<void>;
}

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  windowOpen: boolean;
}

function computeCountdown(targetIso: string): CountdownParts {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      windowOpen: false,
    };
  }
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return {
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
      windowOpen: true,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return {
    days: String(d).padStart(2, '0'),
    hours: String(h).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
    windowOpen: false,
  };
}

const STARTER_BRIEFINGS: Omit<VipBriefingDoc, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'starter-market-1',
    category: 'Market Highlight',
    title: 'Arbitrum Perp Liquidity & BTC Basis Compression Watch',
    summary:
      'On-chain open interest continues concentrating on low-fee L2 venues as annualized perp funding cools from recent extremes. Desk positioning favors patience around clean liquidity sweeps rather than chasing breakout volatility.',
    authorLabel: 'QPQ Desk Brief (Default)',
  },
  {
    id: 'starter-internal-1',
    category: 'Internal News',
    title: 'VIP Reserve Settlement Rails Standardize on USDC-ARB20',
    summary:
      'All VIP Reserve cycle disbursements and partner fee settlements execute natively over Arbitrum One (ARB20) to keep settlement latency low and transaction verification transparent on Arbiscan.',
    authorLabel: 'Reserve Operations (Default)',
  },
  {
    id: 'starter-market-2',
    category: 'Market Highlight',
    title: 'Macro Rate Expectations & Dollar Liquidity Window',
    summary:
      'Real-yield spreads and Treasury auction demand remain primary short-term drivers for BTC/ETH correlation regimes. Risk sizing stays disciplined ahead of upcoming central bank prints.',
    authorLabel: 'QPQ Desk Brief (Default)',
  },
];

export const VipDashboardPanel: React.FC<VipDashboardPanelProps> = ({
  uid,
  userEmail,
  userDisplayName,
  memberProfile,
  connectedWalletAddress,
  capturedRefCode,
  vipAccount,
  vipApplications,
  vipPayouts,
  vipBriefings,
  sponsorReferrals,
  referralUrl,
  telegramBotReferralUrl,
  onApplicationCreated,
  onPayoutCreated,
  onRequestAuth,
}) => {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(vipAccount?.nextPayoutAt || '')
  );

  // Payout form state
  const [payoutType, setPayoutType] = useState<VipPayoutType>('Returns Only');
  const [payoutAmount, setPayoutAmount] = useState('100');
  const [payoutWallet, setPayoutWallet] = useState(
    vipAccount?.walletAddress || connectedWalletAddress || ''
  );
  const [payoutBusy, setPayoutBusy] = useState(false);
  const [payoutErr, setPayoutErr] = useState('');
  const [payoutOk, setPayoutOk] = useState('');

  // Invite copy state
  const [copiedWebInvite, setCopiedWebInvite] = useState(false);
  const [copiedBotInvite, setCopiedBotInvite] = useState(false);

  // Briefings filter
  const [briefFilter, setBriefFilter] = useState<'all' | VipBriefingCategory>('all');

  // Inline VIP application form when not active yet
  const [appName, setAppName] = useState(
    memberProfile?.displayName || userDisplayName || ''
  );
  const [appEmail, setAppEmail] = useState(memberProfile?.email || userEmail || '');
  const [appTelegram, setAppTelegram] = useState(memberProfile?.telegramHandle || '');
  const [appWallet, setAppWallet] = useState(connectedWalletAddress || '');
  const [appInfusion, setAppInfusion] = useState('5000');
  const [appLevel, setAppLevel] = useState<VipExperienceLevel>('Capital Partner');
  const [appInvite, setAppInvite] = useState(capturedRefCode || '');
  const [appNotes, setAppNotes] = useState('');
  const [appBusy, setAppBusy] = useState(false);
  const [appErr, setAppErr] = useState('');
  const [appOk, setAppOk] = useState('');

  useEffect(() => {
    if (!vipAccount?.nextPayoutAt) return;
    setCountdown(computeCountdown(vipAccount.nextPayoutAt));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(vipAccount.nextPayoutAt));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [vipAccount?.nextPayoutAt]);

  useEffect(() => {
    if (vipAccount?.walletAddress) {
      setPayoutWallet((prev) => prev || vipAccount.walletAddress);
    } else if (connectedWalletAddress) {
      setPayoutWallet((prev) => prev || connectedWalletAddress);
    }
  }, [vipAccount?.walletAddress, connectedWalletAddress]);

  useEffect(() => {
    if (memberProfile) {
      setAppName((prev) => prev || memberProfile.displayName || '');
      setAppEmail((prev) => prev || memberProfile.email || '');
      setAppTelegram((prev) => prev || memberProfile.telegramHandle || '');
    }
    if (connectedWalletAddress) {
      setAppWallet((prev) => prev || connectedWalletAddress);
    }
  }, [memberProfile, connectedWalletAddress]);

  const handleCopyWebInvite = () => {
    if (!referralUrl) return;
    navigator.clipboard?.writeText(referralUrl).catch(() => {});
    setCopiedWebInvite(true);
    window.setTimeout(() => setCopiedWebInvite(false), 1800);
  };

  const handleCopyBotInvite = () => {
    if (!telegramBotReferralUrl) return;
    navigator.clipboard?.writeText(telegramBotReferralUrl).catch(() => {});
    setCopiedBotInvite(true);
    window.setTimeout(() => setCopiedBotInvite(false), 1800);
  };

  const handlePayoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !vipAccount) return;
    setPayoutErr('');
    setPayoutOk('');
    setPayoutBusy(true);
    try {
      const created = await submitVipPayoutRequest({
        uid,
        memberName: vipAccount.memberName || memberProfile?.displayName || 'VIP Partner',
        payoutType,
        amountUsd: Number(payoutAmount),
        walletAddress: payoutWallet || vipAccount.walletAddress,
      });
      onPayoutCreated(created);
      setPayoutOk(
        `VIP payout request for $${created.amountUsd.toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} submitted to Reserve Ops.`
      );
    } catch (err) {
      setPayoutErr(
        err instanceof Error ? err.message : 'Unable to submit VIP payout request.'
      );
    } finally {
      setPayoutBusy(false);
    }
  };

  const handleInlineApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) {
      await onRequestAuth();
      return;
    }
    setAppErr('');
    setAppOk('');
    setAppBusy(true);
    try {
      const created = await submitVipApplication({
        uid,
        fullName: appName,
        email: appEmail || `${uid}@vip.quidproquo.local`,
        telegramHandle: appTelegram,
        walletAddress: appWallet,
        intendedInfusionUsd: Number(appInfusion),
        experienceLevel: appLevel,
        inviteCode: appInvite,
        notes: appNotes,
      });
      onApplicationCreated(created);
      setAppOk('VIP Reserve application submitted. Concierge review is now pending.');
    } catch (err) {
      setAppErr(
        err instanceof Error ? err.message : 'Unable to submit VIP application.'
      );
    } finally {
      setAppBusy(false);
    }
  };

  const isActiveVip = vipAccount?.status === 'active';

  // Not yet activated VIP: Gate + Application Form
  if (!isActiveVip) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl p-7 sm:p-9 bg-gradient-to-br from-[#0E1E22] via-[#071215] to-[#050C0E] border border-[#E6C67A]/40 shadow-[0_24px_70px_rgba(0,0,0,0.45)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#E6C67A]">
              <Crown className="w-4 h-4" />
              <span>PRIVATE RESERVE · VIP DESK</span>
            </p>
            <span className="font-mono-tabular text-xs text-[#D6C391]">
              {vipAccount?.status === 'paused'
                ? 'Account Paused'
                : vipApplications.length > 0
                ? `Dossier Status: ${vipApplications[0].status.toUpperCase()}`
                : 'Invitation / Vetting Required'}
            </span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#FAF7F0]">
            quidproquo. VIP Reserve Portal
          </h1>
          <p className="text-sm text-[#D6C391]/85 max-w-2xl leading-relaxed">
            Approved VIP Reserve partners unlock dedicated capital infusion tracking,
            real-time settlement countdowns, priority USDC-ARB20 payout requests, private
            circle referrals, and curated market &amp; internal briefings.
          </p>

          {!uid && (
            <button
              type="button"
              onClick={() => onRequestAuth()}
              className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-xl bg-[#E6C67A] text-[#081316] font-semibold text-xs hover:bg-[#F3DC9B] transition-colors"
            >
              <span>Sign In to Check VIP Access</span>
            </button>
          )}
        </div>

        {vipApplications.length > 0 && (
          <div className="rounded-2xl p-6 bg-[#071215] border border-[#E6C67A]/35 space-y-3">
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E6C67A]">
              Submitted VIP Dossiers
            </p>
            {vipApplications.map((app) => (
              <div
                key={app.id}
                className="p-4 rounded-xl bg-[#0C191D] border border-[#29494D] flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#FAF7F0]">{app.fullName}</p>
                  <p className="font-mono-tabular text-[#9DBABC] mt-0.5">
                    Intended Infusion: ${app.intendedInfusionUsd.toLocaleString('en-US')} ·{' '}
                    {app.experienceLevel} · {formatShortWallet(app.walletAddress)}
                  </p>
                </div>
                <span
                  className={`font-mono-tabular uppercase font-semibold ${
                    app.status === 'approved'
                      ? 'text-[#E6C67A]'
                      : app.status === 'declined'
                      ? 'text-rose-300'
                      : 'text-[#68C9CD]'
                  }`}
                >
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-3xl p-6 sm:p-8 bg-[#071215] border border-[#E6C67A]/30 space-y-5">
          <div>
            <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E6C67A] mb-1">
              VIP APPLICATION
            </p>
            <h2 className="font-display text-xl font-bold text-[#FAF7F0]">
              Submit VIP Reserve Vetting Form
            </h2>
          </div>

          <form onSubmit={handleInlineApplication} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                maxLength={80}
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Full Name *"
                className="px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
              <input
                type="email"
                required
                maxLength={120}
                value={appEmail}
                onChange={(e) => setAppEmail(e.target.value)}
                placeholder="Contact Email *"
                className="px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
              <input
                type="text"
                required
                maxLength={64}
                value={appTelegram}
                onChange={(e) => setAppTelegram(e.target.value)}
                placeholder="Telegram @handle *"
                className="px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
              <input
                type="number"
                required
                min={500}
                max={10000000}
                step="100"
                value={appInfusion}
                onChange={(e) => setAppInfusion(e.target.value)}
                placeholder="Intended Capital Infusion USD (Min 500) *"
                className="px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
              <input
                type="text"
                required
                maxLength={42}
                value={appWallet}
                onChange={(e) => setAppWallet(e.target.value)}
                placeholder="USDC-ARB20 Payout Wallet (0x...) *"
                className="sm:col-span-2 px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
              <select
                value={appLevel}
                onChange={(e) => setAppLevel(e.target.value as VipExperienceLevel)}
                className="px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              >
                <option value="Capital Partner">Capital Partner</option>
                <option value="Active Trader">Active Trader</option>
                <option value="Community Leader">Community Leader</option>
              </select>
              <input
                type="text"
                maxLength={20}
                value={appInvite}
                onChange={(e) => setAppInvite(e.target.value.toUpperCase())}
                placeholder="Invite Code QPQ... (Optional)"
                className="px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
            </div>

            <textarea
              rows={2}
              maxLength={500}
              value={appNotes}
              onChange={(e) => setAppNotes(e.target.value)}
              placeholder="Preferred cycle schedule or allocation notes (optional)..."
              className="w-full px-4 py-3 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs sm:text-sm text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A] resize-none"
            />

            {appErr && (
              <p className="text-xs text-rose-300" role="alert">
                {appErr}
              </p>
            )}
            {appOk && (
              <p className="text-xs text-[#E6C67A]" role="status">
                {appOk}
              </p>
            )}

            <button
              type="submit"
              disabled={appBusy}
              className="min-h-[46px] px-6 py-3 rounded-xl bg-[#E6C67A] text-[#081316] font-semibold text-xs sm:text-sm hover:bg-[#F3DC9B] disabled:opacity-60 transition-colors"
            >
              {appBusy ? 'Submitting...' : 'Submit VIP Application'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Active Ultra-VIP Reserve Dashboard
  const accruedReturnUsd =
    (Number(vipAccount.capitalInfusionUsd) * Number(vipAccount.returnPercent)) / 100;

  const displayedBriefings =
    vipBriefings.length > 0 ? vipBriefings : STARTER_BRIEFINGS;
  const filteredBriefings =
    briefFilter === 'all'
      ? displayedBriefings
      : displayedBriefings.filter((b) => b.category === briefFilter);

  return (
    <div className="space-y-6">
      {/* Ultra-VIP Header Dossier */}
      <div className="rounded-3xl p-7 sm:p-9 bg-gradient-to-br from-[#0F1F24] via-[#071215] to-[#050C0E] border border-[#E6C67A]/45 shadow-[0_24px_80px_rgba(230,198,122,0.08)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#E6C67A]">
              <Crown className="w-4 h-4 shrink-0" />
              <span>{vipAccount.tierName}</span>
              <span aria-hidden="true">·</span>
              <span>Active Status</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#FAF7F0]">
              Welcome, {vipAccount.memberName}
            </h1>
            <p className="text-xs sm:text-sm text-[#D6C391]/85 max-w-2xl leading-relaxed">
              {vipAccount.conciergeNote ||
                'Private Reserve settlement window active on Arbitrum One (USDC-ARB20).'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#0C191D]/90 border border-[#E6C67A]/30 space-y-1.5 font-mono-tabular text-xs shrink-0">
            <div className="flex items-center gap-2 text-[#D6C391]">
              <Wallet className="w-3.5 h-3.5 text-[#E6C67A]" />
              <span>Settlement Vault</span>
            </div>
            <p className="text-[#FAF7F0] font-semibold">
              {formatShortWallet(vipAccount.walletAddress)} · USDC-ARB20
            </p>
            {memberProfile?.referralCode && (
              <p className="text-[#E6C67A]">
                Private Key: {memberProfile.referralCode}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Primary VIP Metrics: Capital Infusion · Percentage Returns · Live Payout Countdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl p-6 bg-[#071215] border border-[#E6C67A]/35 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs text-[#D6C391]">
            <span className="uppercase tracking-[0.14em] font-medium">
              Capital Infusion
            </span>
            <ShieldCheck className="w-4 h-4 text-[#E6C67A]" />
          </div>
          <div>
            <p className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[#FAF7F0]">
              $
              {Number(vipAccount.capitalInfusionUsd).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            <p className="text-xs text-[#9DBABC] mt-1.5">
              Verified active reserve allocation
            </p>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-[#071215] border border-[#E6C67A]/35 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs text-[#D6C391]">
            <span className="uppercase tracking-[0.14em] font-medium">
              Cycle Return
            </span>
            <TrendingUp className="w-4 h-4 text-[#E6C67A]" />
          </div>
          <div>
            <p className="font-mono-tabular text-3xl sm:text-4xl font-bold text-[#E6C67A]">
              {vipAccount.returnPercent >= 0 ? '+' : ''}
              {Number(vipAccount.returnPercent).toFixed(2)}%
            </p>
            <p className="font-mono-tabular text-xs text-[#D6C391] mt-1.5">
              Cycle Gain:{' '}
              {accruedReturnUsd >= 0 ? '+' : '-'}$
              {Math.abs(accruedReturnUsd).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              USD
            </p>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-gradient-to-br from-[#0F1F24] to-[#071215] border border-[#E6C67A]/50 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between text-xs text-[#D6C391]">
            <span className="uppercase tracking-[0.14em] font-medium">
              Payout Countdown
            </span>
            <Clock className="w-4 h-4 text-[#E6C67A]" />
          </div>

          {countdown.windowOpen ? (
            <div>
              <p className="font-display text-2xl font-bold text-[#E6C67A]">
                Settlement Window Open
              </p>
              <p className="text-xs text-[#D6C391] mt-1">
                Submit a payout request below for priority Arbitrum dispatch.
              </p>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-4 gap-2 text-center font-mono-tabular">
                <div className="py-2 rounded-xl bg-[#071114] border border-[#E6C67A]/30">
                  <p className="text-xl font-bold text-[#FAF7F0]">{countdown.days}</p>
                  <p className="text-[10px] text-[#D6C391]">DAYS</p>
                </div>
                <div className="py-2 rounded-xl bg-[#071114] border border-[#E6C67A]/30">
                  <p className="text-xl font-bold text-[#FAF7F0]">{countdown.hours}</p>
                  <p className="text-[10px] text-[#D6C391]">HRS</p>
                </div>
                <div className="py-2 rounded-xl bg-[#071114] border border-[#E6C67A]/30">
                  <p className="text-xl font-bold text-[#FAF7F0]">{countdown.minutes}</p>
                  <p className="text-[10px] text-[#D6C391]">MIN</p>
                </div>
                <div className="py-2 rounded-xl bg-[#071114] border border-[#E6C67A]/30">
                  <p className="text-xl font-bold text-[#E6C67A]">{countdown.seconds}</p>
                  <p className="text-[10px] text-[#D6C391]">SEC</p>
                </div>
              </div>
              <p className="text-[11px] font-mono-tabular text-[#9DBABC] mt-2">
                Target Date:{' '}
                {new Date(vipAccount.nextPayoutAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* VIP Payout Request + Private Invites Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* VIP Payout Request Desk */}
        <div className="lg:col-span-7 rounded-2xl p-6 sm:p-7 bg-[#071215] border border-[#E6C67A]/35 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E6C67A] mb-1">
                PRIORITY SETTLEMENT · USDC-ARB20
              </p>
              <h2 className="font-display text-xl font-bold text-[#FAF7F0]">
                VIP Payout Request
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                setPayoutAmount(
                  String(Math.max(10, Math.round(Math.max(0, accruedReturnUsd) * 100) / 100))
                )
              }
              className="text-xs font-mono-tabular font-semibold text-[#E6C67A] hover:underline"
            >
              Autofill Cycle Return ($
              {Math.max(0, accruedReturnUsd).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              )
            </button>
          </div>

          <form onSubmit={handlePayoutSubmit} className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="vip-payout-type"
                  className="block text-[11px] text-[#D6C391] mb-1"
                >
                  Settlement Type
                </label>
                <select
                  id="vip-payout-type"
                  value={payoutType}
                  onChange={(e) => setPayoutType(e.target.value as VipPayoutType)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
                >
                  <option value="Returns Only">Returns Only</option>
                  <option value="Cycle Settlement">Cycle Settlement</option>
                  <option value="Custom">Custom Request</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="vip-payout-amount"
                  className="block text-[11px] text-[#D6C391] mb-1"
                >
                  Amount (USD · Min $10)
                </label>
                <input
                  id="vip-payout-amount"
                  type="number"
                  min={10}
                  step="0.01"
                  required
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="vip-payout-wallet"
                className="block text-[11px] text-[#D6C391] mb-1"
              >
                Arbitrum USDC-ARB20 Destination Wallet
              </label>
              <input
                id="vip-payout-wallet"
                type="text"
                maxLength={42}
                required
                value={payoutWallet}
                onChange={(e) => setPayoutWallet(e.target.value)}
                placeholder="0x..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0] focus:outline-none focus:border-[#E6C67A]"
              />
            </div>

            {payoutErr && (
              <p className="text-xs text-rose-300" role="alert">
                {payoutErr}
              </p>
            )}
            {payoutOk && (
              <p className="text-xs text-[#E6C67A]" role="status">
                {payoutOk}
              </p>
            )}

            <button
              type="submit"
              disabled={payoutBusy}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E6C67A] text-[#081316] font-semibold text-xs hover:bg-[#F3DC9B] disabled:opacity-60 transition-colors"
            >
              {payoutBusy ? 'Submitting Payout Request...' : 'Request VIP Settlement'}
            </button>
          </form>

          {vipPayouts.length > 0 && (
            <div className="pt-4 border-t border-[#E6C67A]/20 space-y-2">
              <p className="text-xs font-semibold text-[#D6C391]">
                Recent VIP Settlement Requests
              </p>
              {vipPayouts.slice(0, 6).map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-mono-tabular font-semibold text-[#FAF7F0]">
                      ${Number(req.amountUsd).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{' '}
                      · {req.payoutType}
                    </span>
                    <p className="font-mono-tabular text-[11px] text-[#9DBABC]">
                      {formatShortWallet(req.walletAddress)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {req.payoutTxHash &&
                      /^0x[a-fA-F0-9]{64}$/.test(req.payoutTxHash) && (
                        <a
                          href={`https://arbiscan.io/tx/${req.payoutTxHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#E6C67A] hover:underline"
                        >
                          <span>TX</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                    <span
                      className={`font-mono-tabular uppercase ${
                        req.status === 'paid'
                          ? 'text-[#E6C67A]'
                          : req.status === 'rejected'
                          ? 'text-rose-300'
                          : 'text-[#68C9CD]'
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

        {/* Private Invites & Circle Referrals */}
        <div className="lg:col-span-5 rounded-2xl p-6 sm:p-7 bg-[#071215] border border-[#E6C67A]/35 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono-tabular uppercase tracking-wider text-[#E6C67A] mb-1">
                  PRIVATE CIRCLE INVITES
                </p>
                <h2 className="font-display text-xl font-bold text-[#FAF7F0]">
                  Invites &amp; Referrals
                </h2>
              </div>
              <Users className="w-5 h-5 text-[#E6C67A]" />
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono-tabular">
              <div className="p-3.5 rounded-xl bg-[#0C191D] border border-[#E6C67A]/25">
                <p className="text-[11px] text-[#9DBABC]">Direct Invites</p>
                <p className="text-2xl font-bold text-[#FAF7F0] mt-1">
                  {sponsorReferrals.length}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0C191D] border border-[#E6C67A]/25">
                <p className="text-[11px] text-[#9DBABC]">Verified Active</p>
                <p className="text-2xl font-bold text-[#E6C67A] mt-1">
                  {sponsorReferrals.filter((r) => r.status === 'verified').length}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl bg-[#0C191D] border border-[#29494D] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-[#D6C391]">
                    VIP Web Invite Link
                  </p>
                  <p className="font-mono-tabular text-xs text-[#FAF7F0] truncate">
                    {referralUrl || 'Register member code to generate'}
                  </p>
                </div>
                {referralUrl && (
                  <button
                    type="button"
                    onClick={handleCopyWebInvite}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#071215] border border-[#E6C67A]/40 text-[11px] font-semibold text-[#E6C67A] shrink-0"
                  >
                    {copiedWebInvite ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {telegramBotReferralUrl && (
                <div className="p-3.5 rounded-xl bg-[#0C191D] border border-[#29494D] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-[#D6C391]">
                      Telegram Bot Invite
                    </p>
                    <p className="font-mono-tabular text-xs text-[#FAF7F0] truncate">
                      {telegramBotReferralUrl}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyBotInvite}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#071215] border border-[#E6C67A]/40 text-[11px] font-semibold text-[#E6C67A] shrink-0"
                  >
                    {copiedBotInvite ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6C67A]/20 space-y-2">
            <p className="text-xs font-semibold text-[#D6C391]">
              Invited Network Circle
            </p>
            {sponsorReferrals.length === 0 ? (
              <p className="text-xs text-[#9DBABC]">
                No VIP or Starter referrals attributed yet. Share your private invite link
                above.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {sponsorReferrals.slice(0, 8).map((ref) => (
                  <div
                    key={ref.referredUid}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0C191D] text-xs"
                  >
                    <span className="text-[#FAF7F0] truncate">{ref.referredName}</span>
                    <span className="font-mono-tabular text-[11px] uppercase text-[#E6C67A] shrink-0">
                      {ref.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VIP Market Highlights & Internal News Feed */}
      <div className="rounded-2xl p-6 sm:p-7 bg-[#071215] border border-[#E6C67A]/35 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Newspaper className="w-5 h-5 text-[#E6C67A] shrink-0" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#FAF7F0]">
                VIP Market Highlights &amp; Internal News
              </h2>
              <p className="text-xs text-[#9DBABC]">
                {vipBriefings.length > 0
                  ? 'Live desk dispatches published for Private Reserve partners.'
                  : 'Curated Reserve briefings shown until Admin publishes new dispatches.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'Market Highlight', 'Internal News'] as const).map((cat) => {
              const active = briefFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBriefFilter(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#E6C67A] text-[#081316]'
                      : 'bg-[#0C191D] border border-[#29494D] text-[#D6C391] hover:border-[#E6C67A]/50'
                  }`}
                >
                  {cat === 'all' ? 'All Dispatches' : cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {filteredBriefings.map((item) => (
            <article
              key={item.id}
              className="p-5 rounded-2xl bg-[#0C191D] border border-[#E6C67A]/25 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                  <span className="text-[#E6C67A] uppercase">{item.category}</span>
                  <span className="text-[#9DBABC] truncate">{item.authorLabel}</span>
                </div>
                <h3 className="font-display text-base font-bold text-[#FAF7F0] leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-[#D6C391]/85 leading-relaxed">
                  {item.summary}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-[#9DBABC] leading-relaxed">
        Reserve performance figures reflect current cycle tracking reported by Desk
        Operations and do not constitute guaranteed fixed returns. All USDC-ARB20 payouts
        remain subject to final settlement verification on {SITE_CONFIG.payment.network}.
      </p>
    </div>
  );
};
