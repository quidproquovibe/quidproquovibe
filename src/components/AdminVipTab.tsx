import React, { useState } from 'react';
import {
  ArrowUpRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Newspaper,
  Trash2,
} from 'lucide-react';
import { formatShortWallet } from '../lib/evmWallet';
import {
  adminCreateVipBriefing,
  adminDeclineVipApplication,
  adminDeleteVipBriefing,
  adminProvisionVipAccount,
  adminUpdateVipAccount,
  adminUpdateVipPayoutStatus,
  VipAccountDoc,
  VipApplicationDoc,
  VipBriefingCategory,
  VipBriefingDoc,
  VipPayoutRequestDoc,
} from '../services/firestoreService';

interface AdminVipTabProps {
  vipApps: VipApplicationDoc[];
  vipAccounts: VipAccountDoc[];
  vipPayouts: VipPayoutRequestDoc[];
  vipBriefings: VipBriefingDoc[];
  searchTerm: string;
  onReload: () => Promise<void>;
  onError: (msg: string) => void;
}

export const AdminVipTab: React.FC<AdminVipTabProps> = ({
  vipApps,
  vipAccounts,
  vipPayouts,
  vipBriefings,
  searchTerm,
  onReload,
  onError,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Per-application provisioning draft overrides
  const [provisionDrafts, setProvisionDrafts] = useState<
    Record<
      string,
      { tierName: string; infusion: string; returnPct: string; cycleDays: string }
    >
  >({});

  // Per-account edit drafts
  const [accountDrafts, setAccountDrafts] = useState<
    Record<
      string,
      {
        tierName: string;
        capitalInfusionUsd: string;
        returnPercent: string;
        status: 'active' | 'paused';
        nextPayoutAt: string;
        conciergeNote: string;
      }
    >
  >({});

  // Payout TX hash inputs
  const [payoutTxInputs, setPayoutTxInputs] = useState<Record<string, string>>({});

  // Briefing publish form
  const [briefCategory, setBriefCategory] =
    useState<VipBriefingCategory>('Market Highlight');
  const [briefTitle, setBriefTitle] = useState('');
  const [briefAuthor, setBriefAuthor] = useState('QPQ Reserve Desk');
  const [briefSummary, setBriefSummary] = useState('');
  const [briefBusy, setBriefBusy] = useState(false);

  const q = searchTerm.trim().toLowerCase();

  const filteredApps = vipApps.filter(
    (a) =>
      !q ||
      a.fullName.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.telegramHandle.toLowerCase().includes(q) ||
      a.status.toLowerCase().includes(q)
  );

  const filteredAccounts = vipAccounts.filter(
    (acc) =>
      !q ||
      acc.memberName.toLowerCase().includes(q) ||
      acc.tierName.toLowerCase().includes(q) ||
      acc.walletAddress.toLowerCase().includes(q)
  );

  const filteredPayouts = vipPayouts.filter(
    (p) =>
      !q ||
      p.memberName.toLowerCase().includes(q) ||
      p.walletAddress.toLowerCase().includes(q) ||
      p.status.toLowerCase().includes(q)
  );

  const getProvisionDraft = (app: VipApplicationDoc) =>
    provisionDrafts[app.id] || {
      tierName: 'Private Reserve · Black Tier',
      infusion: String(app.intendedInfusionUsd),
      returnPct: '4.5',
      cycleDays: '30',
    };

  const getAccountDraft = (acc: VipAccountDoc) =>
    accountDrafts[acc.uid] || {
      tierName: acc.tierName,
      capitalInfusionUsd: String(acc.capitalInfusionUsd),
      returnPercent: String(acc.returnPercent),
      status: acc.status,
      nextPayoutAt: acc.nextPayoutAt,
      conciergeNote: acc.conciergeNote,
    };

  const handleApproveApp = async (app: VipApplicationDoc) => {
    const draft = getProvisionDraft(app);
    setBusyId(app.id);
    onError('');
    try {
      await adminProvisionVipAccount({
        application: app,
        tierName: draft.tierName,
        capitalInfusionUsd: Number(draft.infusion),
        returnPercent: Number(draft.returnPct),
        cycleDays: Number(draft.cycleDays),
      });
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to provision VIP account.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeclineApp = async (appId: string) => {
    setBusyId(appId);
    onError('');
    try {
      await adminDeclineVipApplication(appId);
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to decline application.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveAccount = async (acc: VipAccountDoc) => {
    const draft = getAccountDraft(acc);
    setBusyId(acc.uid);
    onError('');
    try {
      await adminUpdateVipAccount(acc.uid, {
        tierName: draft.tierName,
        capitalInfusionUsd: Number(draft.capitalInfusionUsd),
        returnPercent: Number(draft.returnPercent),
        status: draft.status,
        nextPayoutAt: draft.nextPayoutAt,
        conciergeNote: draft.conciergeNote,
      });
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to save VIP account.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePayoutAction = async (
    requestId: string,
    status: 'approved' | 'paid' | 'rejected'
  ) => {
    setBusyId(requestId);
    onError('');
    try {
      await adminUpdateVipPayoutStatus(
        requestId,
        status,
        payoutTxInputs[requestId] || ''
      );
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'VIP payout update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishBriefing = async (e: React.FormEvent) => {
    e.preventDefault();
    setBriefBusy(true);
    onError('');
    try {
      await adminCreateVipBriefing({
        category: briefCategory,
        title: briefTitle,
        summary: briefSummary,
        authorLabel: briefAuthor,
      });
      setBriefTitle('');
      setBriefSummary('');
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to publish briefing.');
    } finally {
      setBriefBusy(false);
    }
  };

  const handleDeleteBriefing = async (briefingId: string) => {
    setBusyId(briefingId);
    onError('');
    try {
      await adminDeleteVipBriefing(briefingId);
      await onReload();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to delete briefing.');
    } finally {
      setBusyId(null);
    }
  };

  const copyAddr = (id: string, addr: string) => {
    navigator.clipboard?.writeText(addr).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-8">
      {/* 1. VIP Applications Queue */}
      <div className="rounded-2xl border border-[#E6C67A]/35 bg-[#071215] overflow-hidden">
        <div className="px-6 py-4 bg-[#0C191D] border-b border-[#E6C67A]/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-[#E6C67A]" />
            <h2 className="font-display text-base font-bold text-[#FAF7F0]">
              VIP Reserve Applications ({filteredApps.length})
            </h2>
          </div>
          <span className="font-mono-tabular text-xs text-[#D6C391]">
            Approve to provision active VIP Ledger
          </span>
        </div>

        {filteredApps.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9DBABC]">
            No VIP Reserve applications submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-[#29494D]/70">
            {filteredApps.map((app) => {
              const draft = getProvisionDraft(app);
              const busy = busyId === app.id;
              return (
                <div key={app.id} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#FAF7F0]">
                          {app.fullName}
                        </span>
                        <span className="font-mono-tabular text-xs text-[#E6C67A] uppercase">
                          · {app.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#9DBABC] mt-0.5">
                        {app.email} · {app.telegramHandle} · {app.experienceLevel}
                        {app.inviteCode ? ` · Invite: ${app.inviteCode}` : ''}
                      </p>
                      <p className="font-mono-tabular text-xs text-[#D6C391] mt-1">
                        Wallet: {app.walletAddress} · Intended: $
                        {Number(app.intendedInfusionUsd).toLocaleString('en-US')}
                      </p>
                      {app.notes && (
                        <p className="text-xs text-[#9DBABC] mt-1.5 italic">
                          &ldquo;{app.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  {app.status === 'pending' && (
                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 pt-2 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-[10px] text-[#D6C391] mb-1">
                          Tier Name
                        </label>
                        <input
                          type="text"
                          value={draft.tierName}
                          onChange={(e) =>
                            setProvisionDrafts((prev) => ({
                              ...prev,
                              [app.id]: { ...draft, tierName: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#D6C391] mb-1">
                          Infusion ($)
                        </label>
                        <input
                          type="number"
                          value={draft.infusion}
                          onChange={(e) =>
                            setProvisionDrafts((prev) => ({
                              ...prev,
                              [app.id]: { ...draft, infusion: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#D6C391] mb-1">
                          Return (%)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={draft.returnPct}
                          onChange={(e) =>
                            setProvisionDrafts((prev) => ({
                              ...prev,
                              [app.id]: { ...draft, returnPct: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#D6C391] mb-1">
                          Cycle (Days)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={draft.cycleDays}
                          onChange={(e) =>
                            setProvisionDrafts((prev) => ({
                              ...prev,
                              [app.id]: { ...draft, cycleDays: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleApproveApp(app)}
                          className="flex-1 px-3 py-2 rounded-lg bg-[#E6C67A] text-[#081316] text-xs font-semibold hover:bg-[#F3DC9B] disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeclineApp(app.id)}
                          className="px-3 py-2 rounded-lg border border-rose-500/40 text-rose-300 text-xs hover:bg-rose-950/40 disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Active VIP Accounts Editor */}
      <div className="rounded-2xl border border-[#E6C67A]/35 bg-[#071215] overflow-hidden">
        <div className="px-6 py-4 bg-[#0C191D] border-b border-[#E6C67A]/20 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#FAF7F0]">
            Active VIP Reserve Accounts ({filteredAccounts.length})
          </h2>
          <span className="font-mono-tabular text-xs text-[#9DBABC]">
            Controls live Infusion, % Returns &amp; Countdown
          </span>
        </div>

        {filteredAccounts.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9DBABC]">
            No active VIP Reserve accounts provisioned yet. Approve an application above.
          </div>
        ) : (
          <div className="divide-y divide-[#29494D]/70">
            {filteredAccounts.map((acc) => {
              const draft = getAccountDraft(acc);
              const busy = busyId === acc.uid;
              return (
                <div key={acc.uid} className="p-5 sm:p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#FAF7F0]">{acc.memberName}</p>
                      <p className="font-mono-tabular text-xs text-[#9DBABC]">
                        Wallet: {formatShortWallet(acc.walletAddress)} · Next Payout:{' '}
                        {new Date(draft.nextPayoutAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAccountDrafts((prev) => ({
                          ...prev,
                          [acc.uid]: {
                            ...draft,
                            nextPayoutAt: new Date(
                              Date.now() + 30 * 24 * 60 * 60 * 1000
                            ).toISOString(),
                          },
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C191D] border border-[#E6C67A]/40 text-[11px] font-medium text-[#E6C67A]"
                    >
                      <CalendarClock className="w-3.5 h-3.5" />
                      <span>Set +30 Days Countdown</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 items-end">
                    <div className="sm:col-span-2">
                      <label className="block text-[10px] text-[#D6C391] mb-1">
                        Tier Label
                      </label>
                      <input
                        type="text"
                        value={draft.tierName}
                        onChange={(e) =>
                          setAccountDrafts((prev) => ({
                            ...prev,
                            [acc.uid]: { ...draft, tierName: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#D6C391] mb-1">
                        Infusion ($)
                      </label>
                      <input
                        type="number"
                        value={draft.capitalInfusionUsd}
                        onChange={(e) =>
                          setAccountDrafts((prev) => ({
                            ...prev,
                            [acc.uid]: {
                              ...draft,
                              capitalInfusionUsd: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#D6C391] mb-1">
                        Return (%)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={draft.returnPercent}
                        onChange={(e) =>
                          setAccountDrafts((prev) => ({
                            ...prev,
                            [acc.uid]: { ...draft, returnPercent: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] font-mono-tabular text-xs text-[#FAF7F0]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[#D6C391] mb-1">
                        Status
                      </label>
                      <select
                        value={draft.status}
                        onChange={(e) =>
                          setAccountDrafts((prev) => ({
                            ...prev,
                            [acc.uid]: {
                              ...draft,
                              status: e.target.value as 'active' | 'paused',
                            },
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0]"
                      >
                        <option value="active">Active</option>
                        <option value="paused">Paused</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSaveAccount(acc)}
                      className="px-4 py-2 rounded-lg bg-[#E6C67A] text-[#081316] text-xs font-semibold hover:bg-[#F3DC9B] disabled:opacity-50"
                    >
                      {busy ? 'Saving...' : 'Save VIP'}
                    </button>
                  </div>

                  <input
                    type="text"
                    maxLength={300}
                    value={draft.conciergeNote}
                    onChange={(e) =>
                      setAccountDrafts((prev) => ({
                        ...prev,
                        [acc.uid]: { ...draft, conciergeNote: e.target.value },
                      }))
                    }
                    placeholder="Concierge desk message shown on VIP dashboard..."
                    className="w-full px-3 py-2 rounded-lg bg-[#0C191D] border border-[#29494D] text-xs text-[#D6C391]"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. VIP Payout Requests */}
      <div className="rounded-2xl border border-[#E6C67A]/35 bg-[#071215] overflow-hidden">
        <div className="px-6 py-4 bg-[#0C191D] border-b border-[#E6C67A]/20">
          <h2 className="font-display text-base font-bold text-[#FAF7F0]">
            VIP Settlement Requests ({filteredPayouts.length})
          </h2>
        </div>

        {filteredPayouts.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#9DBABC]">
            No VIP settlement requests submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#0C191D] border-b border-[#29494D] text-xs text-[#D6C391] uppercase">
                <tr>
                  <th className="py-3 px-5">VIP Partner</th>
                  <th className="py-3 px-5">Type / Amount</th>
                  <th className="py-3 px-5">Wallet</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-right">Settlement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#29494D]/70">
                {filteredPayouts.map((req) => {
                  const busy = busyId === req.id;
                  return (
                    <tr key={req.id} className="hover:bg-[#0C191D]/40">
                      <td className="py-3.5 px-5 font-medium text-[#FAF7F0]">
                        {req.memberName}
                      </td>
                      <td className="py-3.5 px-5 font-mono-tabular text-xs text-[#E6C67A]">
                        ${Number(req.amountUsd).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        · {req.payoutType}
                      </td>
                      <td className="py-3.5 px-5 font-mono-tabular text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-[#FAF7F0]">
                            {formatShortWallet(req.walletAddress)}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyAddr(req.id, req.walletAddress)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0C191D] border border-[#29494D] text-[11px] text-[#D6C391]"
                          >
                            {copiedId === req.id ? (
                              <Check className="w-3 h-3 text-[#E6C67A]" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedId === req.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-mono-tabular text-xs uppercase text-[#E6C67A]">
                        {req.status}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {req.status === 'pending' || req.status === 'approved' ? (
                          <div className="inline-flex items-center gap-2">
                            <input
                              type="text"
                              maxLength={120}
                              value={payoutTxInputs[req.id] ?? req.payoutTxHash}
                              onChange={(e) =>
                                setPayoutTxInputs((prev) => ({
                                  ...prev,
                                  [req.id]: e.target.value,
                                }))
                              }
                              placeholder="Arbitrum TX (0x...)"
                              className="w-36 px-2.5 py-1.5 rounded-lg bg-[#0C191D] border border-[#29494D] font-mono-tabular text-[11px] text-[#FAF7F0]"
                            />
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handlePayoutAction(req.id, 'paid')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E6C67A] text-[#081316] text-xs font-semibold"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Mark Paid</span>
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handlePayoutAction(req.id, 'rejected')}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 text-xs"
                            >
                              Reject
                            </button>
                          </div>
                        ) : req.payoutTxHash &&
                          /^0x[a-fA-F0-9]{64}$/.test(req.payoutTxHash) ? (
                          <a
                            href={`https://arbiscan.io/tx/${req.payoutTxHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#E6C67A] hover:underline"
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

      {/* 4. VIP Market Highlights & Internal News Publisher */}
      <div className="rounded-2xl border border-[#E6C67A]/35 bg-[#071215] p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Newspaper className="w-4 h-4 text-[#E6C67A]" />
          <h2 className="font-display text-base font-bold text-[#FAF7F0]">
            Publish VIP Market Highlights &amp; Internal News ({vipBriefings.length})
          </h2>
        </div>

        <form onSubmit={handlePublishBriefing} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={briefCategory}
              onChange={(e) => setBriefCategory(e.target.value as VipBriefingCategory)}
              className="px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0]"
            >
              <option value="Market Highlight">Market Highlight</option>
              <option value="Internal News">Internal News</option>
            </select>
            <input
              type="text"
              required
              maxLength={120}
              value={briefTitle}
              onChange={(e) => setBriefTitle(e.target.value)}
              placeholder="Headline (e.g., ETH Basis Update)"
              className="px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0]"
            />
            <input
              type="text"
              required
              maxLength={60}
              value={briefAuthor}
              onChange={(e) => setBriefAuthor(e.target.value)}
              placeholder="Author / Desk Label"
              className="px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0]"
            />
          </div>
          <textarea
            rows={2}
            required
            maxLength={600}
            value={briefSummary}
            onChange={(e) => setBriefSummary(e.target.value)}
            placeholder="Write key market insight or internal Reserve update..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C191D] border border-[#29494D] text-xs text-[#FAF7F0] resize-none"
          />
          <button
            type="submit"
            disabled={briefBusy}
            className="px-5 py-2.5 rounded-xl bg-[#E6C67A] text-[#081316] text-xs font-semibold hover:bg-[#F3DC9B] disabled:opacity-50"
          >
            {briefBusy ? 'Publishing...' : 'Publish VIP Briefing'}
          </button>
        </form>

        {vipBriefings.length > 0 && (
          <div className="space-y-2 pt-3 border-t border-[#29494D]">
            {vipBriefings.map((b) => (
              <div
                key={b.id}
                className="p-3.5 rounded-xl bg-[#0C191D] border border-[#29494D] flex items-start justify-between gap-4 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono-tabular text-[11px] text-[#E6C67A]">
                    {b.category} · {b.authorLabel}
                  </p>
                  <p className="font-semibold text-[#FAF7F0] mt-0.5">{b.title}</p>
                  <p className="text-[#9DBABC] mt-1">{b.summary}</p>
                </div>
                <button
                  type="button"
                  disabled={busyId === b.id}
                  onClick={() => handleDeleteBriefing(b.id)}
                  aria-label={`Delete briefing ${b.title}`}
                  className="p-2 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-950/40 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
