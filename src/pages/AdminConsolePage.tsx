import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminVipTab } from '../components/AdminVipTab';
import { useAuth } from '../context/AuthContext';
import { formatShortWallet } from '../lib/evmWallet';
import {
  adminMarkReferralRefunded,
  adminRejectPaymentClaim,
  adminUpdateLeadStatus,
  adminUpdateMemberAccount,
  adminUpdateWithdrawalStatus,
  adminVerifyPaymentClaim,
  adminVerifyStarterSale,
  fetchAllLeadsAdmin,
  fetchAllMembersAdmin,
  fetchAllPaymentClaimsAdmin,
  fetchAllReferralsAdmin,
  fetchAllVipAccountsAdmin,
  fetchAllVipApplicationsAdmin,
  fetchAllVipPayoutsAdmin,
  fetchAllWithdrawalRequestsAdmin,
  fetchVipBriefings,
  InterestLeadDoc,
  MemberAccountType,
  MemberProfile,
  MemberRank,
  PaymentClaimDoc,
  ReferralRecord,
  VipAccountDoc,
  VipApplicationDoc,
  VipBriefingDoc,
  VipPayoutRequestDoc,
  WithdrawalRequestDoc,
} from '../services/firestoreService';

interface AdminConsolePageProps {
  onBackToSite: () => void;
  onGoApp: () => void;
}

type AdminTab = 'payments' | 'withdrawals' | 'vip' | 'referrals' | 'members' | 'leads';

const RANKS: MemberRank[] = [
  'Associate',
  'Bronze',
  'Silver',
  'Gold',
  'Platinum',
  'Diamond',
];

export const AdminConsolePage: React.FC<AdminConsolePageProps> = ({
  onBackToSite,
  onGoApp,
}) => {
  const { user, authReady, isAdmin, signInWithGoogle, signOutUser } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('payments');
  const [members, setMembers] = useState<MemberProfile[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [leads, setLeads] = useState<InterestLeadDoc[]>([]);
  const [paymentClaims, setPaymentClaims] = useState<PaymentClaimDoc[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequestDoc[]>([]);
  const [vipApps, setVipApps] = useState<VipApplicationDoc[]>([]);
  const [vipAccounts, setVipAccounts] = useState<VipAccountDoc[]>([]);
  const [vipPayouts, setVipPayouts] = useState<VipPayoutRequestDoc[]>([]);
  const [vipBriefings, setVipBriefings] = useState<VipBriefingDoc[]>([]);
  const [payoutTxInputs, setPayoutTxInputs] = useState<Record<string, string>>({});
  const [copiedWalletId, setCopiedWalletId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const [m, r, l, p, w, va, vacc, vp, vb] = await Promise.all([
        fetchAllMembersAdmin(),
        fetchAllReferralsAdmin(),
        fetchAllLeadsAdmin(),
        fetchAllPaymentClaimsAdmin(),
        fetchAllWithdrawalRequestsAdmin(),
        fetchAllVipApplicationsAdmin(),
        fetchAllVipAccountsAdmin(),
        fetchAllVipPayoutsAdmin(),
        fetchVipBriefings(),
      ]);
      setMembers(m);
      setReferrals(r);
      setLeads(l);
      setPaymentClaims(p);
      setWithdrawals(w);
      setVipApps(va);
      setVipAccounts(vacc);
      setVipPayouts(vp);
      setVipBriefings(vb);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load admin records.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#08191D] text-[#F5FAFA] flex items-center justify-center p-6">
        <p className="text-sm text-[#9DBABC]">Verifying session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#08191D] text-[#F5FAFA] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl p-8 bg-[#102B30] border border-[#29494D] text-center space-y-5">
          <ShieldCheck className="w-10 h-10 text-[#68C9CD] mx-auto" />
          <h1 className="font-display text-2xl font-bold">
            quidproquo. Admin Console
          </h1>
          <p className="text-sm text-[#9DBABC] leading-relaxed">
            Sign in with your authorized administrator Google account to manage referral
            tracking, verify Starter sales, and review member progression.
          </p>
          <button
            type="button"
            onClick={() => signInWithGoogle()}
            className="w-full min-h-[46px] px-5 py-3 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] transition-colors"
          >
            Sign In with Google
          </button>
          <button
            type="button"
            onClick={onBackToSite}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-[#29494D] text-xs text-[#9DBABC] hover:text-[#F5FAFA]"
          >
            Back to Website
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#08191D] text-[#F5FAFA] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl p-8 bg-[#102B30] border border-[#29494D] text-center space-y-5">
          <XCircle className="w-10 h-10 text-rose-300 mx-auto" />
          <h1 className="font-display text-2xl font-bold">Access Restricted</h1>
          <p className="text-sm text-[#9DBABC] leading-relaxed">
            Signed in as <span className="text-[#F5FAFA]">{user.email}</span>. This
            account does not have administrator permissions.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onGoApp}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7]"
            >
              Open Member App (/app)
            </button>
            <button
              type="button"
              onClick={() => signOutUser()}
              className="w-full min-h-[44px] px-5 py-2.5 rounded-xl border border-[#29494D] text-xs text-[#9DBABC] hover:text-[#F5FAFA]"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const verifiedSalesCount = referrals.filter((r) => r.status === 'verified').length;
  const totalCommissionUsd = referrals
    .filter((r) => r.status === 'verified')
    .reduce((sum, r) => sum + (r.commissionUsd || 0), 0);

  const normalizedQuery = searchTerm.trim().toLowerCase();

  const filteredReferrals = referrals.filter(
    (r) =>
      !normalizedQuery ||
      r.referredName.toLowerCase().includes(normalizedQuery) ||
      r.sponsorCode.toLowerCase().includes(normalizedQuery) ||
      r.status.toLowerCase().includes(normalizedQuery)
  );

  const filteredMembers = members.filter(
    (m) =>
      !normalizedQuery ||
      m.displayName.toLowerCase().includes(normalizedQuery) ||
      m.email.toLowerCase().includes(normalizedQuery) ||
      m.referralCode.toLowerCase().includes(normalizedQuery) ||
      m.referredByCode.toLowerCase().includes(normalizedQuery)
  );

  const filteredLeads = leads.filter(
    (l) =>
      !normalizedQuery ||
      l.name.toLowerCase().includes(normalizedQuery) ||
      l.email.toLowerCase().includes(normalizedQuery) ||
      l.referredByCode.toLowerCase().includes(normalizedQuery)
  );

  const filteredPayments = paymentClaims.filter(
    (p) =>
      !normalizedQuery ||
      p.memberName.toLowerCase().includes(normalizedQuery) ||
      p.txHash.toLowerCase().includes(normalizedQuery) ||
      p.sponsorCode.toLowerCase().includes(normalizedQuery) ||
      p.status.toLowerCase().includes(normalizedQuery)
  );

  const filteredWithdrawals = withdrawals.filter(
    (w) =>
      !normalizedQuery ||
      w.memberName.toLowerCase().includes(normalizedQuery) ||
      w.walletAddress.toLowerCase().includes(normalizedQuery) ||
      w.status.toLowerCase().includes(normalizedQuery)
  );

  const handleWithdrawalUpdate = async (
    requestId: string,
    status: 'approved' | 'paid' | 'rejected'
  ) => {
    setActionBusyId(requestId);
    try {
      await adminUpdateWithdrawalStatus(
        requestId,
        status,
        payoutTxInputs[requestId] || ''
      );
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Withdrawal update failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleCopyWithdrawWallet = (id: string, addr: string) => {
    navigator.clipboard?.writeText(addr).catch(() => {});
    setCopiedWalletId(id);
    window.setTimeout(() => setCopiedWalletId(null), 1800);
  };

  const handleVerifyPayment = async (claim: PaymentClaimDoc) => {
    setActionBusyId(claim.id);
    try {
      await adminVerifyPaymentClaim(claim);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment verification failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleRejectPayment = async (claimId: string) => {
    setActionBusyId(claimId);
    try {
      await adminRejectPaymentClaim(claimId);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Rejection failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleVerifySale = async (referral: ReferralRecord) => {
    setActionBusyId(referral.referredUid);
    try {
      await adminVerifyStarterSale(referral);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Verification failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleRefund = async (referral: ReferralRecord) => {
    setActionBusyId(referral.referredUid);
    try {
      await adminMarkReferralRefunded(referral);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Refund update failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleMemberChange = async (
    uid: string,
    updates: { rank?: MemberRank; accountType?: MemberAccountType }
  ) => {
    setActionBusyId(uid);
    try {
      await adminUpdateMemberAccount(uid, updates);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  const handleLeadStatus = async (
    leadId: string,
    status: 'new' | 'contacted' | 'converted'
  ) => {
    setActionBusyId(leadId);
    try {
      await adminUpdateLeadStatus(leadId, status);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Lead update failed.');
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#08191D] text-[#F5FAFA]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 h-16 px-5 sm:px-8 bg-[#08191D]/92 backdrop-blur-md border-b border-[#29494D] flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9DBABC] hover:text-[#F5FAFA] min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Website</span>
          </button>
          <span className="font-display text-lg font-bold">
            quidproquo<span className="text-[#68C9CD]">.</span>{' '}
            <span className="text-sm font-normal text-[#9DBABC]">Admin Console</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadAdminData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl border border-[#29494D] text-xs font-medium text-[#BDE9E7] hover:border-[#68C9CD] transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onGoApp}
            className="px-4 py-2 min-h-[40px] rounded-xl bg-[#102B30] border border-[#29494D] text-xs font-medium text-[#F5FAFA] hover:border-[#68C9CD]"
          >
            /app
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        {errorMsg && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200"
          >
            {errorMsg}
          </div>
        )}

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl p-6 bg-[#102B30]/75 border border-[#29494D]">
            <p className="text-xs text-[#9DBABC]">Registered Accounts</p>
            <p className="font-mono-tabular text-3xl font-bold text-[#F5FAFA] mt-2">
              {members.length}
            </p>
          </div>
          <div className="rounded-2xl p-6 bg-[#102B30]/75 border border-[#29494D]">
            <p className="text-xs text-[#9DBABC]">Attributed Referrals</p>
            <p className="font-mono-tabular text-3xl font-bold text-[#BDE9E7] mt-2">
              {referrals.length}
            </p>
          </div>
          <div className="rounded-2xl p-6 bg-[#102B30]/75 border border-[#29494D]">
            <p className="text-xs text-[#9DBABC]">Verified $50 Sales</p>
            <p className="font-mono-tabular text-3xl font-bold text-[#68C9CD] mt-2">
              {verifiedSalesCount}
            </p>
          </div>
          <div className="rounded-2xl p-6 bg-[#102B30]/75 border border-[#29494D]">
            <p className="text-xs text-[#9DBABC]">Verified Direct Commissions</p>
            <p className="font-mono-tabular text-3xl font-bold text-[#68C9CD] mt-2">
              ${totalCommissionUsd}
            </p>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'payments', label: `USDC Payments (${paymentClaims.length})` },
                { id: 'withdrawals', label: `Withdrawals (${withdrawals.length})` },
                { id: 'vip', label: `VIP Reserve (${vipApps.length}/${vipAccounts.length})` },
                { id: 'referrals', label: `Referrals (${referrals.length})` },
                { id: 'members', label: `Members & Affiliates (${members.length})` },
                { id: 'leads', label: `Interest Leads (${leads.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-semibold transition-colors ${
                  activeTab === t.id
                    ? t.id === 'vip'
                      ? 'bg-[#E6C67A] text-[#081316]'
                      : 'bg-[#68C9CD] text-[#08191D]'
                    : t.id === 'vip'
                    ? 'bg-[#071215] border border-[#E6C67A]/40 text-[#E6C67A] hover:border-[#E6C67A]'
                    : 'bg-[#102B30]/70 border border-[#29494D] text-[#9DBABC] hover:text-[#F5FAFA]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#9DBABC] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, TX hash, or QPQ code..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#102B30] border border-[#29494D] text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/60 focus:outline-none focus:border-[#68C9CD]"
            />
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'payments' && (
          <div className="rounded-2xl border border-[#29494D] bg-[#102B30]/55 overflow-hidden">
            {filteredPayments.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#9DBABC]">
                No USDC-ARB20 payment confirmations submitted yet. When members send 50 USDC to
                0xf42207da7bc0aa6720d9e21be23ff2c5556afa39 and submit their TX hash, they appear
                here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#08191D] border-b border-[#29494D] text-xs text-[#9DBABC] uppercase">
                    <tr>
                      <th className="py-3.5 px-5">Member</th>
                      <th className="py-3.5 px-5">Network / Amount</th>
                      <th className="py-3.5 px-5">Arbitrum TX Hash</th>
                      <th className="py-3.5 px-5">Sponsor</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#29494D]/70">
                    {filteredPayments.map((claim) => {
                      const busy = actionBusyId === claim.id;
                      const isEvmHash = /^0x[a-fA-F0-9]{64}$/.test(claim.txHash);
                      return (
                        <tr key={claim.id} className="hover:bg-[#08191D]/40">
                          <td className="py-4 px-5">
                            <div className="font-medium text-[#F5FAFA]">{claim.memberName}</div>
                            {claim.telegramHandle && (
                              <div className="text-xs text-[#9DBABC]">{claim.telegramHandle}</div>
                            )}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs text-[#BDE9E7]">
                            ${claim.amountUsd} {claim.network}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs">
                            <div className="flex items-center gap-2">
                              <span className="text-[#F5FAFA]">
                                {claim.txHash.length > 22
                                  ? `${claim.txHash.slice(0, 12)}...${claim.txHash.slice(-8)}`
                                  : claim.txHash}
                              </span>
                              {isEvmHash && (
                                <a
                                  href={`https://arbiscan.io/tx/${claim.txHash}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[#68C9CD] hover:underline"
                                >
                                  <span>Arbiscan</span>
                                  <ArrowUpRight className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs text-[#68C9CD]">
                            {claim.sponsorCode || 'Direct'}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs">
                            <span
                              className={
                                claim.status === 'verified'
                                  ? 'text-[#68C9CD]'
                                  : claim.status === 'rejected'
                                  ? 'text-rose-300'
                                  : 'text-[#BDE9E7]'
                              }
                            >
                              {claim.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right space-x-2 whitespace-nowrap">
                            {claim.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleVerifyPayment(claim)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#68C9CD] text-[#08191D] text-xs font-semibold hover:bg-[#BDE9E7] disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Verify &amp; Activate</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleRejectPayment(claim.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 text-xs hover:bg-rose-950/40 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="rounded-2xl border border-[#29494D] bg-[#102B30]/55 overflow-hidden">
            {filteredWithdrawals.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#9DBABC]">
                No commission withdrawal requests submitted yet. Partners with at least $10
                available balance can request USDC-ARB20 payouts from /app.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#08191D] border-b border-[#29494D] text-xs text-[#9DBABC] uppercase">
                    <tr>
                      <th className="py-3.5 px-5">Partner</th>
                      <th className="py-3.5 px-5">Amount</th>
                      <th className="py-3.5 px-5">USDC-ARB20 Wallet</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Payout Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#29494D]/70">
                    {filteredWithdrawals.map((w) => {
                      const busy = actionBusyId === w.id;
                      return (
                        <tr key={w.id} className="hover:bg-[#08191D]/40">
                          <td className="py-4 px-5">
                            <div className="font-medium text-[#F5FAFA]">{w.memberName}</div>
                            {w.telegramHandle && (
                              <div className="text-xs text-[#9DBABC]">{w.telegramHandle}</div>
                            )}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs font-semibold text-[#68C9CD]">
                            ${Number(w.amountUsd).toFixed(2)} {w.network}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs">
                            <div className="flex items-center gap-2">
                              <span className="text-[#F5FAFA]">
                                {formatShortWallet(w.walletAddress)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopyWithdrawWallet(w.id, w.walletAddress)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-[11px] text-[#BDE9E7]"
                              >
                                {copiedWalletId === w.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-[#68C9CD]" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-xs">
                            <span
                              className={
                                w.status === 'paid'
                                  ? 'text-[#68C9CD]'
                                  : w.status === 'rejected'
                                  ? 'text-rose-300'
                                  : 'text-[#BDE9E7]'
                              }
                            >
                              {w.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            {w.status === 'pending' || w.status === 'approved' ? (
                              <div className="inline-flex items-center gap-2">
                                <input
                                  type="text"
                                  maxLength={120}
                                  value={payoutTxInputs[w.id] ?? w.payoutTxHash}
                                  onChange={(e) =>
                                    setPayoutTxInputs((prev) => ({
                                      ...prev,
                                      [w.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="TX Hash (optional)"
                                  className="w-36 px-2.5 py-1.5 rounded-lg bg-[#08191D] border border-[#29494D] font-mono-tabular text-[11px] text-[#F5FAFA]"
                                />
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleWithdrawalUpdate(w.id, 'paid')}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#68C9CD] text-[#08191D] text-xs font-semibold hover:bg-[#BDE9E7] disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Mark Paid</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleWithdrawalUpdate(w.id, 'rejected')}
                                  className="px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 text-xs hover:bg-rose-950/40 disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </div>
                            ) : w.payoutTxHash && /^0x[a-fA-F0-9]{64}$/.test(w.payoutTxHash) ? (
                              <a
                                href={`https://arbiscan.io/tx/${w.payoutTxHash}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs text-[#68C9CD] hover:underline"
                              >
                                <span>Arbiscan</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-xs text-[#9DBABC]">Closed</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'vip' && (
          <AdminVipTab
            vipApps={vipApps}
            vipAccounts={vipAccounts}
            vipPayouts={vipPayouts}
            vipBriefings={vipBriefings}
            searchTerm={searchTerm}
            onReload={loadAdminData}
            onError={setErrorMsg}
          />
        )}

        {activeTab === 'referrals' && (
          <div className="rounded-2xl border border-[#29494D] bg-[#102B30]/55 overflow-hidden">
            {filteredReferrals.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#9DBABC]">
                No referral attribution records found yet. When a visitor signs up using a
                ?ref=QPQ... link, their attribution record appears here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#08191D] border-b border-[#29494D] text-xs text-[#9DBABC] uppercase">
                    <tr>
                      <th className="py-3.5 px-5">Referred Member</th>
                      <th className="py-3.5 px-5">Sponsor Code</th>
                      <th className="py-3.5 px-5">Package</th>
                      <th className="py-3.5 px-5">Commission</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#29494D]/70">
                    {filteredReferrals.map((ref) => {
                      const busy = actionBusyId === ref.referredUid;
                      return (
                        <tr key={ref.referredUid} className="hover:bg-[#08191D]/40">
                          <td className="py-4 px-5 font-medium text-[#F5FAFA]">
                            {ref.referredName}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-[#68C9CD]">
                            {ref.sponsorCode}
                          </td>
                          <td className="py-4 px-5 text-xs text-[#9DBABC]">
                            {ref.packagePurchased === 'starter_50'
                              ? 'Starter ($50)'
                              : 'Free Registration'}
                          </td>
                          <td className="py-4 px-5 font-mono-tabular text-[#F5FAFA]">
                            ${ref.commissionUsd}
                          </td>
                          <td className="py-4 px-5 text-xs font-mono-tabular">
                            <span
                              className={
                                ref.status === 'verified'
                                  ? 'text-[#68C9CD]'
                                  : ref.status === 'refunded'
                                  ? 'text-rose-300'
                                  : 'text-[#BDE9E7]'
                              }
                            >
                              {ref.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-right space-x-2 whitespace-nowrap">
                            {ref.status !== 'verified' && ref.status !== 'refunded' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleVerifySale(ref)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#68C9CD] text-[#08191D] text-xs font-semibold hover:bg-[#BDE9E7] disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Verify $50 Sale (+$10)</span>
                              </button>
                            )}
                            {ref.status !== 'refunded' && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleRefund(ref)}
                                className="px-3 py-1.5 rounded-lg border border-[#29494D] text-xs text-[#9DBABC] hover:text-rose-300 hover:border-rose-400/50 disabled:opacity-50"
                              >
                                Refund
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="rounded-2xl border border-[#29494D] bg-[#102B30]/55 overflow-hidden">
            {filteredMembers.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#9DBABC]">
                <Users className="w-8 h-8 text-[#68C9CD] mx-auto mb-3" />
                No members or affiliates registered yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#08191D] border-b border-[#29494D] text-xs text-[#9DBABC] uppercase">
                    <tr>
                      <th className="py-3.5 px-5">Member</th>
                      <th className="py-3.5 px-5">Own Ref Code</th>
                      <th className="py-3.5 px-5">Referred By</th>
                      <th className="py-3.5 px-5">Account Type</th>
                      <th className="py-3.5 px-5">Sales / Comm</th>
                      <th className="py-3.5 px-5">Rank</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#29494D]/70">
                    {filteredMembers.map((m) => (
                      <tr key={m.uid} className="hover:bg-[#08191D]/40">
                        <td className="py-4 px-5">
                          <div className="font-medium text-[#F5FAFA]">{m.displayName}</div>
                          <div className="text-xs text-[#9DBABC]">
                            {m.email}
                            {m.telegramHandle ? ` · ${m.telegramHandle}` : ''}
                            {m.walletAddress ? ` · ${formatShortWallet(m.walletAddress)}` : ''}
                          </div>
                        </td>
                        <td className="py-4 px-5 font-mono-tabular text-xs text-[#68C9CD]">
                          {m.referralCode}
                        </td>
                        <td className="py-4 px-5 font-mono-tabular text-xs text-[#9DBABC]">
                          {m.referredByCode || 'Direct'}
                        </td>
                        <td className="py-4 px-5">
                          <select
                            aria-label={`Account type for ${m.displayName}`}
                            value={m.accountType}
                            disabled={actionBusyId === m.uid}
                            onChange={(e) =>
                              handleMemberChange(m.uid, {
                                accountType: e.target.value as MemberAccountType,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#08191D] border border-[#29494D] text-xs text-[#F5FAFA]"
                          >
                            <option value="affiliate">Free Affiliate</option>
                            <option value="starter_pending">Starter Pending</option>
                            <option value="starter_active">Starter Active ($50)</option>
                          </select>
                        </td>
                        <td className="py-4 px-5 font-mono-tabular text-xs text-[#F5FAFA]">
                          {m.directSalesCount} sales · ${m.grossCommissionUsd}
                        </td>
                        <td className="py-4 px-5">
                          <select
                            aria-label={`Rank for ${m.displayName}`}
                            value={m.rank}
                            disabled={actionBusyId === m.uid}
                            onChange={(e) =>
                              handleMemberChange(m.uid, {
                                rank: e.target.value as MemberRank,
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#08191D] border border-[#29494D] text-xs text-[#F5FAFA]"
                          >
                            {RANKS.map((rk) => (
                              <option key={rk} value={rk}>
                                {rk}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="rounded-2xl border border-[#29494D] bg-[#102B30]/55 overflow-hidden">
            {filteredLeads.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#9DBABC]">
                No onboarding interest leads recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#08191D] border-b border-[#29494D] text-xs text-[#9DBABC] uppercase">
                    <tr>
                      <th className="py-3.5 px-5">Lead</th>
                      <th className="py-3.5 px-5">Pathway</th>
                      <th className="py-3.5 px-5">Sponsor Code</th>
                      <th className="py-3.5 px-5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#29494D]/70">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-[#08191D]/40">
                        <td className="py-4 px-5">
                          <div className="font-medium text-[#F5FAFA]">{lead.name}</div>
                          <div className="text-xs text-[#9DBABC]">
                            {lead.email}
                            {lead.telegramHandle ? ` · ${lead.telegramHandle}` : ''}
                          </div>
                        </td>
                        <td className="py-4 px-5 text-xs text-[#BDE9E7]">
                          {lead.pathway}
                        </td>
                        <td className="py-4 px-5 font-mono-tabular text-xs text-[#68C9CD]">
                          {lead.referredByCode || 'None'}
                        </td>
                        <td className="py-4 px-5">
                          <select
                            aria-label={`Lead status for ${lead.name}`}
                            value={lead.status}
                            disabled={actionBusyId === lead.id}
                            onChange={(e) =>
                              handleLeadStatus(
                                lead.id,
                                e.target.value as 'new' | 'contacted' | 'converted'
                              )
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#08191D] border border-[#29494D] text-xs text-[#F5FAFA]"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="converted">Converted</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
