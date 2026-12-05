import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, CheckCircle2, Copy, Send, Wallet, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { useTelegramWebApp } from '../hooks/useTelegramWebApp';
import { formatShortWallet } from '../lib/evmWallet';
import {
  MemberPathway,
  normalizeReferralCode,
  submitInterestLead,
  submitStarterPaymentClaim,
} from '../services/firestoreService';

interface InterestModalProps {
  isOpen: boolean;
  initialTopic: string;
  onClose: () => void;
}

export const InterestModal: React.FC<InterestModalProps> = ({
  isOpen,
  initialTopic,
  onClose,
}) => {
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
  const { isTelegramEnv, tgUser, initData, openExternalUrl } = useTelegramWebApp();

  const [name, setName] = useState('');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [sponsorCode, setSponsorCode] = useState(capturedRefCode || '');
  const [accountType, setAccountType] = useState<'affiliate' | 'starter_pending'>(
    'affiliate'
  );
  const [pathway, setPathway] = useState<MemberPathway>('self-trade');
  const [txHashInput, setTxHashInput] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedWallet, setCopiedWallet] = useState(false);

  useEffect(() => {
    if (initialTopic.toLowerCase().includes('managed')) {
      setPathway('managed-interest');
      setAccountType('starter_pending');
    } else if (
      initialTopic.toLowerCase().includes('starter') ||
      initialTopic.toLowerCase().includes('self-trade')
    ) {
      setPathway('self-trade');
      setAccountType('starter_pending');
    } else {
      setAccountType('affiliate');
    }
  }, [initialTopic]);

  useEffect(() => {
    if (capturedRefCode && !sponsorCode) {
      setSponsorCode(capturedRefCode);
    }
  }, [capturedRefCode, sponsorCode]);

  useEffect(() => {
    if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [user, name]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleClose = () => {
    setError('');
    setSubmitted(false);
    onClose();
  };

  useEffect(() => {
    if (tgUser?.username && !telegramHandle) {
      setTelegramHandle(`@${tgUser.username}`);
    }
  }, [tgUser, telegramHandle]);

  const finalizeProfileAfterAuth = async (params: {
    uid: string;
    displayName: string | null;
    email: string | null;
    walletAddress?: string;
  }) => {
    const finalName =
      name.trim() ||
      params.displayName ||
      [tgUser?.first_name, tgUser?.last_name].filter(Boolean).join(' ') ||
      (params.walletAddress ? formatShortWallet(params.walletAddress) : '') ||
      'Member';
    const resolvedEmail =
      params.email ||
      (params.walletAddress
        ? `${params.walletAddress.toLowerCase()}@wallet.quidproquo.local`
        : `${params.uid}@telegram.quidproquo.local`);
    const cleanSponsor = normalizeReferralCode(sponsorCode);

    await completeRegistration({
      displayName: finalName,
      email: resolvedEmail,
      telegramHandle: telegramHandle.trim(),
      walletAddress: params.walletAddress,
      accountType,
      pathway,
      sponsorCodeOverride: cleanSponsor,
    });

    await submitInterestLead({
      uid: params.uid,
      name: finalName,
      email: resolvedEmail,
      telegramHandle: telegramHandle.trim(),
      pathway: `${accountType === 'affiliate' ? 'Free Affiliate' : 'Starter ($50 · USDC-ARB20)'} · ${pathway}`,
      referredByCode: cleanSponsor,
    });

    if (accountType === 'starter_pending' && txHashInput.trim().length >= 8) {
      await submitStarterPaymentClaim({
        uid: params.uid,
        memberName: finalName,
        telegramHandle: telegramHandle.trim(),
        sponsorCode: cleanSponsor,
        txHash: txHashInput.trim(),
      });
    }

    setSubmitted(true);
  };

  const handleRegisterWithGoogle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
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
        setError('Sign-in is required to generate your unique referral link.');
        setSubmitting(false);
        return;
      }

      await finalizeProfileAfterAuth({
        uid: currentUser.uid,
        displayName: currentUser.displayName,
        email: currentUser.email,
        walletAddress: connectedWalletAddress,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete registration. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterWithWallet = async () => {
    setError('');
    setSubmitting(true);

    try {
      const { user: walletUser, address } = await signInWithEvmWallet();
      await finalizeProfileAfterAuth({
        uid: walletUser.uid,
        displayName: walletUser.displayName,
        email: walletUser.email,
        walletAddress: address,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect EVM wallet. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const personalReferralUrl =
    memberProfile && typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL || '/'}?ref=${memberProfile.referralCode}`
      : '';

  const copyLink = () => {
    if (!personalReferralUrl) return;
    navigator.clipboard?.writeText(personalReferralUrl).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const copyWalletAddress = () => {
    navigator.clipboard?.writeText(SITE_CONFIG.payment.address).catch(() => {});
    setCopiedWallet(true);
    window.setTimeout(() => setCopiedWallet(false), 1800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="interest-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-3xl p-7 sm:p-8 bg-[#08191D] border border-[#29494D] shadow-2xl text-[#F5FAFA]"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#29494D]">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#68C9CD] mb-1">
                  QUIDPROQUO. REGISTRATION
                </p>
                <h2
                  id="interest-modal-title"
                  className="font-display text-2xl font-bold text-[#F5FAFA]"
                >
                  {memberProfile
                    ? 'Your Account & Referral Link'
                    : 'Register & Get Your Referral Link'}
                </h2>
              </div>

              <button
                type="button"
                aria-label="Close modal"
                onClick={handleClose}
                className="min-w-[40px] min-h-[40px] rounded-lg border border-[#29494D] flex items-center justify-center text-[#9DBABC] hover:text-[#F5FAFA] hover:border-[#68C9CD] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {memberProfile || submitted ? (
              <div className="pt-6 space-y-5">
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#102B30] border border-[#68C9CD]/50">
                  <CheckCircle2
                    className="w-5 h-5 text-[#68C9CD] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="text-sm leading-relaxed">
                    <p className="font-semibold text-[#F5FAFA] mb-1">
                      Registered as {memberProfile?.displayName || name}
                    </p>
                    <p className="text-[#9DBABC]">
                      Your unique referral code{' '}
                      <span className="font-mono-tabular text-[#68C9CD] font-semibold">
                        {memberProfile?.referralCode}
                      </span>{' '}
                      is active and tracked in the database.
                    </p>
                  </div>
                </div>

                {personalReferralUrl && (
                  <div className="p-4 rounded-2xl bg-[#102B30]/70 border border-[#29494D] space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                      Your Unique Referral Link
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-xs text-[#F5FAFA] truncate">
                        {personalReferralUrl}
                      </span>
                      <button
                        type="button"
                        onClick={copyLink}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-xs font-medium text-[#BDE9E7] shrink-0"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#68C9CD]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {memberProfile?.accountType === 'starter_active' ? (
                  <div className="p-4 rounded-2xl bg-[#102B30]/75 border border-[#68C9CD]/50 space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                      Self-Trade Unlocked · 100% On-Chain Decentralized Prop Firm
                    </p>
                    <p className="text-xs text-[#9DBABC] leading-relaxed">
                      Your Starter account is active. You will be redirected to{' '}
                      <strong className="text-[#F5FAFA]">iceberg.cash</strong> — a 100%
                      on-chain, fully decentralized prop firm — using our official
                      registration link.
                    </p>
                    {isTelegramEnv ? (
                      <button
                        type="button"
                        onClick={() => openExternalUrl(SITE_CONFIG.selfTradeProvider.referralUrl)}
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs inline-flex items-center justify-center gap-2 hover:bg-[#BDE9E7] transition-colors"
                      >
                        <span>Trade on Iceberg (100% On-Chain)</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    ) : (
                      <a
                        href={SITE_CONFIG.selfTradeProvider.referralUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-xs inline-flex items-center justify-center gap-2 hover:bg-[#BDE9E7] transition-colors"
                      >
                        <span>Trade on Iceberg (100% On-Chain)</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#102B30]/70 border border-[#29494D] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                        Starter ($50) · {SITE_CONFIG.payment.network}
                      </p>
                      <span className="font-mono-tabular text-xs text-[#BDE9E7]">
                        50 {SITE_CONFIG.payment.asset}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] sm:text-xs text-[#F5FAFA] break-all">
                        {SITE_CONFIG.payment.address}
                      </span>
                      <button
                        type="button"
                        onClick={copyWalletAddress}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#08191D] border border-[#29494D] hover:border-[#68C9CD] text-xs font-medium text-[#BDE9E7] shrink-0"
                      >
                        {copiedWallet ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#68C9CD]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#9DBABC]">
                      Send strictly on {SITE_CONFIG.payment.network}. Once verified, /app
                      unlocks your redirect to{' '}
                      <strong className="text-[#F5FAFA]">iceberg.cash</strong> (a 100%
                      on-chain, fully decentralized prop firm).
                    </p>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={SITE_CONFIG.social.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[#BDE9E7] transition-colors"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Join Telegram Channel</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[46px] px-5 py-3 rounded-xl border border-[#29494D] text-sm text-[#F5FAFA] hover:border-[#68C9CD] transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegisterWithGoogle} className="pt-6 space-y-4" noValidate>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAccountType('affiliate')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      accountType === 'affiliate'
                        ? 'bg-[#102B30] border-[#68C9CD]'
                        : 'bg-[#102B30]/40 border-[#29494D]'
                    }`}
                  >
                    <div className="font-display text-sm font-bold text-[#F5FAFA]">
                      Free Affiliate
                    </div>
                    <div className="text-[11px] text-[#9DBABC]">$0 · Referral Link</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('starter_pending')}
                    className={`p-3 rounded-xl border text-left transition-colors ${
                      accountType === 'starter_pending'
                        ? 'bg-[#102B30] border-[#68C9CD]'
                        : 'bg-[#102B30]/40 border-[#29494D]'
                    }`}
                  >
                    <div className="font-display text-sm font-bold text-[#F5FAFA]">
                      Starter ($50)
                    </div>
                    <div className="text-[11px] text-[#9DBABC]">Member Interest</div>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="interest-pathway"
                    className="block text-xs font-medium text-[#9DBABC] mb-1.5"
                  >
                    Trading Pathway Preference
                  </label>
                  <select
                    id="interest-pathway"
                    value={pathway}
                    onChange={(e) => setPathway(e.target.value as MemberPathway)}
                    className="w-full px-4 py-3 rounded-xl bg-[#102B30] border border-[#29494D] text-sm text-[#F5FAFA] focus:outline-none focus:border-[#68C9CD]"
                  >
                    <option value="self-trade">Self-Trade ($5,000 Evaluation)</option>
                    <option value="managed-interest">
                      Managed Trading (Coming Soon Updates)
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="interest-name"
                    className="block text-xs font-medium text-[#9DBABC] mb-1.5"
                  >
                    Display Name
                  </label>
                  <input
                    id="interest-name"
                    type="text"
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-4 py-3 rounded-xl bg-[#102B30] border border-[#29494D] text-sm text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="interest-tg"
                      className="block text-xs font-medium text-[#9DBABC] mb-1.5"
                    >
                      Telegram Username
                    </label>
                    <input
                      id="interest-tg"
                      type="text"
                      maxLength={64}
                      value={telegramHandle}
                      onChange={(e) => setTelegramHandle(e.target.value)}
                      placeholder="@username"
                      className="w-full px-4 py-3 rounded-xl bg-[#102B30] border border-[#29494D] text-sm text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="interest-sponsor"
                      className="block text-xs font-medium text-[#9DBABC] mb-1.5"
                    >
                      Sponsor Code (Optional)
                    </label>
                    <input
                      id="interest-sponsor"
                      type="text"
                      maxLength={20}
                      value={sponsorCode}
                      onChange={(e) => setSponsorCode(e.target.value.toUpperCase())}
                      placeholder="QPQ..."
                      className="w-full px-4 py-3 rounded-xl bg-[#102B30] border border-[#29494D] font-mono-tabular text-sm text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                    />
                  </div>
                </div>

                {accountType === 'starter_pending' && (
                  <div className="p-4 rounded-2xl bg-[#102B30]/75 border border-[#68C9CD]/40 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#68C9CD]">
                        Pay 50 USDC · {SITE_CONFIG.payment.network}
                      </span>
                      <span className="font-mono-tabular text-xs text-[#BDE9E7]">
                        One-time
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#08191D] border border-[#29494D]">
                      <span className="font-mono-tabular text-[11px] text-[#F5FAFA] break-all">
                        {SITE_CONFIG.payment.address}
                      </span>
                      <button
                        type="button"
                        onClick={copyWalletAddress}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#102B30] border border-[#29494D] hover:border-[#68C9CD] text-[11px] font-medium text-[#BDE9E7] shrink-0"
                      >
                        {copiedWallet ? (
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
                    <p className="text-[11px] text-[#9DBABC]">
                      Send strictly 50 USDC on <strong>Arbitrum One (ARB20)</strong>. Paste
                      your transaction hash below if already sent (optional).
                    </p>
                    <input
                      type="text"
                      maxLength={120}
                      value={txHashInput}
                      onChange={(e) => setTxHashInput(e.target.value)}
                      placeholder="Arbitrum TX Hash 0x... (optional)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#08191D] border border-[#29494D] font-mono-tabular text-xs text-[#F5FAFA] placeholder:text-[#9DBABC]/50 focus:outline-none focus:border-[#68C9CD]"
                    />
                  </div>
                )}

                {error && (
                  <p className="text-xs text-rose-300 font-medium" role="alert">
                    {error}
                  </p>
                )}

                <p className="text-xs text-[#9DBABC] leading-relaxed">
                  {isTelegramEnv
                    ? 'Verify with Telegram or connect an EVM wallet to record your registration and receive your unique trackable referral link.'
                    : 'Sign in with Google or an EVM wallet to verify your identity, record your registration, and receive your unique referral link.'}
                </p>

                <div className="pt-2 flex flex-col gap-2.5">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 min-h-[46px] px-5 py-3 rounded-xl bg-[#68C9CD] text-[#08191D] font-semibold text-sm hover:bg-[#BDE9E7] disabled:opacity-60 transition-colors"
                    >
                      {submitting
                        ? 'Saving...'
                        : user
                        ? 'Complete Registration'
                        : isTelegramEnv
                        ? 'Continue with Telegram'
                        : 'Continue with Google'}
                    </button>
                    {!user && (
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleRegisterWithWallet}
                        className="flex-1 min-h-[46px] px-4 py-3 rounded-xl border border-[#68C9CD]/60 bg-[#102B30] text-[#F5FAFA] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:border-[#68C9CD] disabled:opacity-60 transition-colors"
                      >
                        <Wallet className="w-4 h-4 text-[#68C9CD]" />
                        <span>EVM Wallet</span>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[42px] px-5 py-2 rounded-xl border border-[#29494D] text-xs text-[#9DBABC] hover:text-[#F5FAFA] transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
