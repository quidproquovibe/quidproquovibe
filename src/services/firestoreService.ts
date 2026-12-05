import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SITE_CONFIG } from '../config/site';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type MemberAccountType = 'affiliate' | 'starter_pending' | 'starter_active';
export type MemberPathway = 'self-trade' | 'managed-interest';
export type MemberRank =
  | 'Associate'
  | 'Bronze'
  | 'Silver'
  | 'Gold'
  | 'Platinum'
  | 'Diamond';

export interface MemberProfile {
  uid: string;
  displayName: string;
  email: string;
  telegramHandle: string;
  walletAddress?: string;
  accountType: MemberAccountType;
  pathway: MemberPathway;
  referralCode: string;
  referredByCode: string;
  referredByUid: string;
  rank: MemberRank;
  completedQuestIds: string[];
  xp: number;
  directSalesCount: number;
  grossCommissionUsd: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReferralCodeDoc {
  code: string;
  ownerUid: string;
  ownerLabel: string;
  uplineUids?: string[];
  createdAt?: unknown;
}

export interface ReferralRecord {
  referredUid: string;
  referredName: string;
  sponsorUid: string;
  sponsorCode: string;
  packagePurchased: 'none' | 'starter_50';
  commissionUsd: number;
  status: 'registered' | 'pending_verification' | 'verified' | 'refunded';
  uplineUids?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UnilevelGenealogyNode extends ReferralRecord {
  level: 1 | 2 | 3 | 4 | 5;
}

export interface WithdrawalRequestDoc {
  id: string;
  uid: string;
  memberName: string;
  telegramHandle: string;
  amountUsd: number;
  network: 'USDC-ARB20';
  walletAddress: string;
  payoutTxHash: string;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InterestLeadDoc {
  id: string;
  uid: string;
  name: string;
  email: string;
  telegramHandle: string;
  pathway: string;
  referredByCode: string;
  status: 'new' | 'contacted' | 'converted';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentClaimDoc {
  id: string;
  uid: string;
  memberName: string;
  telegramHandle: string;
  sponsorCode: string;
  amountUsd: number;
  network: 'USDC-ARB20';
  recipientAddress: string;
  txHash: string;
  status: 'pending' | 'verified' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

const REFERRAL_CODE_REGEX = /^QPQ[A-Z0-9]{2,17}$/;

export function sanitizeString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function normalizeReferralCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
}

export function normalizeWalletAddress(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  return /^0x[a-fA-F0-9]{40}$/.test(trimmed) ? trimmed : '';
}

export function isValidReferralCodeFormat(code: string): boolean {
  return REFERRAL_CODE_REGEX.test(code);
}

export function generateCandidateCode(uid: string): string {
  const cleanUid = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = cleanUid.slice(0, 4).padEnd(4, 'X');
  const rand = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `QPQ${suffix}${rand}`.slice(0, 10);
}

export async function resolveReferralCode(codeRaw: string): Promise<ReferralCodeDoc | null> {
  const code = normalizeReferralCode(codeRaw);
  if (!isValidReferralCodeFormat(code)) return null;
  const path = `referralCodes/${code}`;
  try {
    const snap = await getDoc(doc(db, 'referralCodes', code));
    if (!snap.exists()) return null;
    return snap.data() as ReferralCodeDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchMemberProfile(uid: string): Promise<MemberProfile | null> {
  const path = `members/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'members', uid));
    if (!snap.exists()) return null;
    return snap.data() as MemberProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createMemberAccount(params: {
  uid: string;
  displayName: string;
  email: string;
  telegramHandle: string;
  walletAddress?: string;
  accountType: 'affiliate' | 'starter_pending';
  pathway: MemberPathway;
  referredByCodeRaw: string;
}): Promise<MemberProfile> {
  const safeName = sanitizeString(params.displayName, 80) || 'Member';
  const safeEmail = sanitizeString(params.email, 120);
  const safeTelegram = sanitizeString(params.telegramHandle, 64);
  const safeWallet = normalizeWalletAddress(params.walletAddress);

  // Pick a guaranteed unused referral code
  let uniqueCode = generateCandidateCode(params.uid);
  for (let i = 0; i < 4; i++) {
    const existing = await resolveReferralCode(uniqueCode);
    if (!existing) break;
    uniqueCode = generateCandidateCode(params.uid + i);
  }

  // Validate optional sponsor referral code (prevent self-referral)
  let sponsorCode = '';
  let sponsorUid = '';
  let uplineUids: string[] = [];
  const candidateSponsor = normalizeReferralCode(params.referredByCodeRaw);
  if (candidateSponsor && isValidReferralCodeFormat(candidateSponsor)) {
    const sponsorDoc = await resolveReferralCode(candidateSponsor);
    if (sponsorDoc && sponsorDoc.ownerUid !== params.uid) {
      sponsorCode = sponsorDoc.code;
      sponsorUid = sponsorDoc.ownerUid;
      const parentChain = Array.isArray(sponsorDoc.uplineUids)
        ? sponsorDoc.uplineUids.filter((id) => id && id !== params.uid)
        : [];
      uplineUids = [sponsorUid, ...parentChain].slice(0, 5);
    }
  }

  const batch = writeBatch(db);
  const now = serverTimestamp();

  const codeRef = doc(db, 'referralCodes', uniqueCode);
  batch.set(codeRef, {
    code: uniqueCode,
    ownerUid: params.uid,
    ownerLabel: safeName.slice(0, 60),
    uplineUids,
    createdAt: now,
  });

  const memberPayload: MemberProfile = {
    uid: params.uid,
    displayName: safeName,
    email: safeEmail,
    telegramHandle: safeTelegram,
    ...(safeWallet ? { walletAddress: safeWallet } : {}),
    accountType: params.accountType,
    pathway: params.pathway,
    referralCode: uniqueCode,
    referredByCode: sponsorCode,
    referredByUid: sponsorUid,
    rank: 'Associate',
    completedQuestIds: [],
    xp: 0,
    directSalesCount: 0,
    grossCommissionUsd: 0,
    createdAt: now,
    updatedAt: now,
  };

  batch.set(doc(db, 'members', params.uid), memberPayload);

  if (sponsorCode && sponsorUid) {
    const referralRef = doc(db, 'referrals', params.uid);
    batch.set(referralRef, {
      referredUid: params.uid,
      referredName: safeName,
      sponsorUid,
      sponsorCode,
      packagePurchased: 'none',
      commissionUsd: 0,
      status: 'registered',
      uplineUids,
      createdAt: now,
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
    return memberPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `members/${params.uid}`);
  }
}

export async function updateMemberFields(
  uid: string,
  fields: Partial<
    Pick<
      MemberProfile,
      | 'displayName'
      | 'telegramHandle'
      | 'walletAddress'
      | 'pathway'
      | 'completedQuestIds'
      | 'xp'
    >
  >
): Promise<void> {
  const path = `members/${uid}`;
  const cleanPayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof fields.displayName === 'string') {
    cleanPayload.displayName = sanitizeString(fields.displayName, 80) || 'Member';
  }
  if (typeof fields.telegramHandle === 'string') {
    cleanPayload.telegramHandle = sanitizeString(fields.telegramHandle, 64);
  }
  if (typeof fields.walletAddress === 'string') {
    cleanPayload.walletAddress = normalizeWalletAddress(fields.walletAddress);
  }
  if (fields.pathway) {
    cleanPayload.pathway = fields.pathway;
  }
  if (Array.isArray(fields.completedQuestIds)) {
    cleanPayload.completedQuestIds = fields.completedQuestIds
      .slice(0, 25)
      .map((id) => sanitizeString(id, 64));
  }
  if (typeof fields.xp === 'number') {
    cleanPayload.xp = Math.max(0, Math.min(100000, Math.round(fields.xp)));
  }

  try {
    await updateDoc(doc(db, 'members', uid), cleanPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchSponsorReferrals(sponsorUid: string): Promise<ReferralRecord[]> {
  const path = 'referrals';
  try {
    const q = query(
      collection(db, path),
      where('sponsorUid', '==', sponsorUid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ReferralRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUnilevelGenealogy(
  uid: string
): Promise<UnilevelGenealogyNode[]> {
  const path = 'referrals';
  try {
    const [directSnap, chainSnap] = await Promise.all([
      getDocs(query(collection(db, path), where('sponsorUid', '==', uid), limit(100))),
      getDocs(
        query(collection(db, path), where('uplineUids', 'array-contains', uid), limit(100))
      ).catch(() => null),
    ]);

    const merged = new Map<string, UnilevelGenealogyNode>();

    const upsert = (record: ReferralRecord) => {
      const idx = Array.isArray(record.uplineUids) ? record.uplineUids.indexOf(uid) : -1;
      const rawLevel = idx >= 0 ? idx + 1 : record.sponsorUid === uid ? 1 : 0;
      if (rawLevel < 1 || rawLevel > 5) return;
      merged.set(record.referredUid, {
        ...record,
        level: rawLevel as 1 | 2 | 3 | 4 | 5,
      });
    };

    directSnap.docs.forEach((d) => upsert(d.data() as ReferralRecord));
    chainSnap?.docs.forEach((d) => upsert(d.data() as ReferralRecord));

    return Array.from(merged.values()).sort((a, b) => a.level - b.level);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitInterestLead(params: {
  uid: string;
  name: string;
  email: string;
  telegramHandle: string;
  pathway: string;
  referredByCode: string;
}): Promise<void> {
  const leadId = `${params.uid}_${Date.now()}`;
  const path = `interestLeads/${leadId}`;
  try {
    await setDoc(doc(db, 'interestLeads', leadId), {
      uid: params.uid,
      name: sanitizeString(params.name, 80) || 'Member',
      email: sanitizeString(params.email, 120),
      telegramHandle: sanitizeString(params.telegramHandle, 64),
      pathway: sanitizeString(params.pathway, 80) || 'quidproquo. Starter ($50)',
      referredByCode: normalizeReferralCode(params.referredByCode),
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin Console Operations ---
export async function fetchAllMembersAdmin(): Promise<MemberProfile[]> {
  const path = 'members';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as MemberProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllReferralsAdmin(): Promise<ReferralRecord[]> {
  const path = 'referrals';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ReferralRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllLeadsAdmin(): Promise<InterestLeadDoc[]> {
  const path = 'interestLeads';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InterestLeadDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminVerifyStarterSale(referral: ReferralRecord): Promise<void> {
  if (referral.status === 'verified') return;
  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.update(doc(db, 'referrals', referral.referredUid), {
    packagePurchased: 'starter_50',
    commissionUsd: 10,
    status: 'verified',
    updatedAt: now,
  });

  batch.update(doc(db, 'members', referral.referredUid), {
    accountType: 'starter_active',
    updatedAt: now,
  });

  batch.update(doc(db, 'members', referral.sponsorUid), {
    directSalesCount: increment(1),
    grossCommissionUsd: increment(10),
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `referrals/${referral.referredUid}`
    );
  }
}

export async function adminMarkReferralRefunded(referral: ReferralRecord): Promise<void> {
  if (referral.status === 'refunded') return;
  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.update(doc(db, 'referrals', referral.referredUid), {
    status: 'refunded',
    commissionUsd: 0,
    updatedAt: now,
  });

  if (referral.status === 'verified') {
    batch.update(doc(db, 'members', referral.sponsorUid), {
      directSalesCount: increment(-1),
      grossCommissionUsd: increment(-10),
      updatedAt: now,
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.UPDATE,
      `referrals/${referral.referredUid}`
    );
  }
}

export async function adminUpdateMemberAccount(
  uid: string,
  updates: { rank?: MemberRank; accountType?: MemberAccountType }
): Promise<void> {
  const path = `members/${uid}`;
  try {
    await updateDoc(doc(db, 'members', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateLeadStatus(
  leadId: string,
  status: 'new' | 'contacted' | 'converted'
): Promise<void> {
  const path = `interestLeads/${leadId}`;
  try {
    await updateDoc(doc(db, 'interestLeads', leadId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- USDC-ARB20 Starter Payment Claims ---
export async function submitStarterPaymentClaim(params: {
  uid: string;
  memberName: string;
  telegramHandle: string;
  sponsorCode: string;
  txHash: string;
}): Promise<PaymentClaimDoc> {
  const cleanHash = sanitizeString(params.txHash, 120);
  if (cleanHash.length < 8) {
    throw new Error('Please paste a valid Arbitrum transaction hash (0x...) or reference.');
  }

  const claimId = `${params.uid}_${Date.now()}`;
  const path = `paymentClaims/${claimId}`;
  const payload = {
    uid: params.uid,
    memberName: sanitizeString(params.memberName, 80) || 'Member',
    telegramHandle: sanitizeString(params.telegramHandle, 64),
    sponsorCode: normalizeReferralCode(params.sponsorCode),
    amountUsd: SITE_CONFIG.payment.amountUsd,
    network: SITE_CONFIG.payment.networkCode,
    recipientAddress: SITE_CONFIG.payment.address,
    txHash: cleanHash,
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'paymentClaims', claimId), payload);
    return { id: claimId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserPaymentClaims(uid: string): Promise<PaymentClaimDoc[]> {
  const path = 'paymentClaims';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PaymentClaimDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllPaymentClaimsAdmin(): Promise<PaymentClaimDoc[]> {
  const path = 'paymentClaims';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PaymentClaimDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminVerifyPaymentClaim(claim: PaymentClaimDoc): Promise<void> {
  if (claim.status === 'verified') return;

  const referralSnap = await getDoc(doc(db, 'referrals', claim.uid)).catch(() => null);
  const batch = writeBatch(db);
  const now = serverTimestamp();

  batch.update(doc(db, 'paymentClaims', claim.id), {
    status: 'verified',
    updatedAt: now,
  });

  batch.update(doc(db, 'members', claim.uid), {
    accountType: 'starter_active',
    updatedAt: now,
  });

  if (referralSnap && referralSnap.exists()) {
    const referral = referralSnap.data() as ReferralRecord;
    if (referral.status !== 'verified' && referral.status !== 'refunded') {
      batch.update(doc(db, 'referrals', claim.uid), {
        packagePurchased: 'starter_50',
        commissionUsd: 10,
        status: 'verified',
        updatedAt: now,
      });

      batch.update(doc(db, 'members', referral.sponsorUid), {
        directSalesCount: increment(1),
        grossCommissionUsd: increment(10),
        updatedAt: now,
      });
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `paymentClaims/${claim.id}`);
  }
}

export async function adminRejectPaymentClaim(claimId: string): Promise<void> {
  const path = `paymentClaims/${claimId}`;
  try {
    await updateDoc(doc(db, 'paymentClaims', claimId), {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Commission Withdrawal Requests ($10 Minimum · USDC-ARB20) ---
export const MIN_WITHDRAWAL_USD = 10;

export async function fetchUserWithdrawalRequests(
  uid: string
): Promise<WithdrawalRequestDoc[]> {
  const path = 'withdrawalRequests';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<WithdrawalRequestDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitWithdrawalRequest(params: {
  uid: string;
  memberName: string;
  telegramHandle: string;
  amountUsd: number;
  walletAddress: string;
}): Promise<WithdrawalRequestDoc> {
  const cleanWallet = normalizeWalletAddress(params.walletAddress);
  if (!cleanWallet) {
    throw new Error('Enter a valid Arbitrum One (0x...) USDC-ARB20 wallet address.');
  }

  const roundedAmount = Math.round(Number(params.amountUsd) * 100) / 100;
  if (!Number.isFinite(roundedAmount) || roundedAmount < MIN_WITHDRAWAL_USD) {
    throw new Error(`Minimum withdrawal request is $${MIN_WITHDRAWAL_USD}.00 USD.`);
  }

  const [memberSnap, existingReqs] = await Promise.all([
    getDoc(doc(db, 'members', params.uid)),
    fetchUserWithdrawalRequests(params.uid),
  ]);

  if (!memberSnap.exists()) {
    throw new Error('Member profile not found.');
  }
  const member = memberSnap.data() as MemberProfile;
  const reservedUsd = existingReqs
    .filter((r) => r.status !== 'rejected')
    .reduce((sum, r) => sum + (Number(r.amountUsd) || 0), 0);
  const availableUsd = Math.max(0, (member.grossCommissionUsd || 0) - reservedUsd);

  if (roundedAmount > availableUsd) {
    throw new Error(
      `Requested amount ($${roundedAmount.toFixed(2)}) exceeds your available balance ($${availableUsd.toFixed(2)}).`
    );
  }

  const requestId = `${params.uid}_${Date.now()}`;
  const path = `withdrawalRequests/${requestId}`;
  const payload = {
    uid: params.uid,
    memberName: sanitizeString(params.memberName, 80) || 'Member',
    telegramHandle: sanitizeString(params.telegramHandle, 64),
    amountUsd: roundedAmount,
    network: SITE_CONFIG.payment.networkCode,
    walletAddress: cleanWallet,
    payoutTxHash: '',
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'withdrawalRequests', requestId), payload);
    return { id: requestId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllWithdrawalRequestsAdmin(): Promise<WithdrawalRequestDoc[]> {
  const path = 'withdrawalRequests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<WithdrawalRequestDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateWithdrawalStatus(
  requestId: string,
  status: 'approved' | 'paid' | 'rejected',
  payoutTxHash?: string
): Promise<void> {
  const path = `withdrawalRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'withdrawalRequests', requestId), {
      status,
      payoutTxHash: sanitizeString(payoutTxHash || '', 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- VIP Reserve Portal & Admin Operations ---
export type VipExperienceLevel =
  | 'Active Trader'
  | 'Capital Partner'
  | 'Community Leader';
export type VipPayoutType = 'Returns Only' | 'Cycle Settlement' | 'Custom';
export type VipBriefingCategory = 'Market Highlight' | 'Internal News';

export interface VipApplicationDoc {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  telegramHandle: string;
  walletAddress: string;
  intendedInfusionUsd: number;
  experienceLevel: VipExperienceLevel;
  inviteCode: string;
  notes: string;
  status: 'pending' | 'approved' | 'declined';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VipAccountDoc {
  uid: string;
  memberName: string;
  tierName: string;
  status: 'active' | 'paused';
  capitalInfusionUsd: number;
  returnPercent: number;
  nextPayoutAt: string;
  walletAddress: string;
  conciergeNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VipPayoutRequestDoc {
  id: string;
  uid: string;
  memberName: string;
  payoutType: VipPayoutType;
  amountUsd: number;
  network: 'USDC-ARB20';
  walletAddress: string;
  payoutTxHash: string;
  status: 'pending' | 'approved' | 'paid' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VipBriefingDoc {
  id: string;
  category: VipBriefingCategory;
  title: string;
  summary: string;
  authorLabel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export async function submitVipApplication(params: {
  uid: string;
  fullName: string;
  email: string;
  telegramHandle: string;
  walletAddress: string;
  intendedInfusionUsd: number;
  experienceLevel: VipExperienceLevel;
  inviteCode?: string;
  notes?: string;
}): Promise<VipApplicationDoc> {
  const cleanName = sanitizeString(params.fullName, 80);
  if (!cleanName) {
    throw new Error('Please enter your full name.');
  }
  const cleanEmail = sanitizeString(params.email, 120);
  if (cleanEmail.length < 3) {
    throw new Error('Please provide a valid contact email.');
  }
  const cleanTelegram = sanitizeString(params.telegramHandle, 64);
  if (!cleanTelegram) {
    throw new Error('Please enter your Telegram @handle for VIP concierge vetting.');
  }
  const cleanWallet = normalizeWalletAddress(params.walletAddress);
  if (!cleanWallet) {
    throw new Error('Enter a valid Arbitrum One (0x...) USDC-ARB20 settlement wallet.');
  }
  const cleanInfusion = Math.round(Number(params.intendedInfusionUsd) * 100) / 100;
  if (!Number.isFinite(cleanInfusion) || cleanInfusion < 500 || cleanInfusion > 10000000) {
    throw new Error('Intended VIP capital infusion must be at least $500 USD.');
  }

  const appId = `${params.uid}_${Date.now()}`;
  const path = `vipApplications/${appId}`;
  const payload = {
    uid: params.uid,
    fullName: cleanName,
    email: cleanEmail,
    telegramHandle: cleanTelegram,
    walletAddress: cleanWallet,
    intendedInfusionUsd: cleanInfusion,
    experienceLevel: params.experienceLevel,
    inviteCode: normalizeReferralCode(params.inviteCode || ''),
    notes: sanitizeString(params.notes || '', 500),
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'vipApplications', appId), payload);
    return { id: appId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserVipApplications(uid: string): Promise<VipApplicationDoc[]> {
  const path = 'vipApplications';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<VipApplicationDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchVipAccount(uid: string): Promise<VipAccountDoc | null> {
  const path = `vipAccounts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'vipAccounts', uid));
    if (!snap.exists()) return null;
    return snap.data() as VipAccountDoc;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchVipBriefings(): Promise<VipBriefingDoc[]> {
  const path = 'vipBriefings';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<VipBriefingDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserVipPayoutRequests(
  uid: string
): Promise<VipPayoutRequestDoc[]> {
  const path = 'vipPayoutRequests';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<VipPayoutRequestDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitVipPayoutRequest(params: {
  uid: string;
  memberName: string;
  payoutType: VipPayoutType;
  amountUsd: number;
  walletAddress: string;
}): Promise<VipPayoutRequestDoc> {
  const cleanWallet = normalizeWalletAddress(params.walletAddress);
  if (!cleanWallet) {
    throw new Error('Enter a valid Arbitrum One (0x...) USDC-ARB20 wallet address.');
  }
  const roundedAmount = Math.round(Number(params.amountUsd) * 100) / 100;
  if (!Number.isFinite(roundedAmount) || roundedAmount < 10 || roundedAmount > 10000000) {
    throw new Error('VIP payout request must be at least $10.00 USD.');
  }

  const requestId = `${params.uid}_${Date.now()}`;
  const path = `vipPayoutRequests/${requestId}`;
  const payload = {
    uid: params.uid,
    memberName: sanitizeString(params.memberName, 80) || 'VIP Partner',
    payoutType: params.payoutType,
    amountUsd: roundedAmount,
    network: SITE_CONFIG.payment.networkCode,
    walletAddress: cleanWallet,
    payoutTxHash: '',
    status: 'pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'vipPayoutRequests', requestId), payload);
    return { id: requestId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin VIP Reserve Management ---
export async function fetchAllVipApplicationsAdmin(): Promise<VipApplicationDoc[]> {
  const path = 'vipApplications';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<VipApplicationDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllVipAccountsAdmin(): Promise<VipAccountDoc[]> {
  const path = 'vipAccounts';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as VipAccountDoc);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllVipPayoutsAdmin(): Promise<VipPayoutRequestDoc[]> {
  const path = 'vipPayoutRequests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<VipPayoutRequestDoc, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminProvisionVipAccount(params: {
  application: VipApplicationDoc;
  tierName: string;
  capitalInfusionUsd: number;
  returnPercent: number;
  cycleDays: number;
  conciergeNote?: string;
}): Promise<void> {
  const cleanWallet = normalizeWalletAddress(params.application.walletAddress);
  if (!cleanWallet) {
    throw new Error('Application is missing a valid 0x settlement wallet address.');
  }

  const nextDate = new Date(
    Date.now() + Math.max(1, Math.round(params.cycleDays)) * 24 * 60 * 60 * 1000
  ).toISOString();

  const existingVipSnap = await getDoc(doc(db, 'vipAccounts', params.application.uid)).catch(
    () => null
  );
  const now = serverTimestamp();
  const batch = writeBatch(db);

  batch.update(doc(db, 'vipApplications', params.application.id), {
    status: 'approved',
    updatedAt: now,
  });

  const accountRef = doc(db, 'vipAccounts', params.application.uid);
  const payload = {
    uid: params.application.uid,
    memberName: sanitizeString(params.application.fullName, 80) || 'VIP Partner',
    tierName: sanitizeString(params.tierName, 60) || 'Private Reserve · Black Tier',
    status: 'active' as const,
    capitalInfusionUsd: Math.max(0, Math.min(10000000, Number(params.capitalInfusionUsd) || 0)),
    returnPercent: Math.max(-100, Math.min(1000, Number(params.returnPercent) || 0)),
    nextPayoutAt: nextDate,
    walletAddress: cleanWallet,
    conciergeNote: sanitizeString(
      params.conciergeNote || 'Active cycle settlement window enabled.',
      300
    ),
    createdAt: existingVipSnap?.exists() ? existingVipSnap.data().createdAt : now,
    updatedAt: now,
  };

  batch.set(accountRef, payload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(
      error,
      OperationType.WRITE,
      `vipAccounts/${params.application.uid}`
    );
  }
}

export async function adminDeclineVipApplication(appId: string): Promise<void> {
  const path = `vipApplications/${appId}`;
  try {
    await updateDoc(doc(db, 'vipApplications', appId), {
      status: 'declined',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateVipAccount(
  uid: string,
  updates: Partial<
    Pick<
      VipAccountDoc,
      | 'tierName'
      | 'status'
      | 'capitalInfusionUsd'
      | 'returnPercent'
      | 'nextPayoutAt'
      | 'walletAddress'
      | 'conciergeNote'
    >
  >
): Promise<void> {
  const path = `vipAccounts/${uid}`;
  const cleanPayload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (typeof updates.tierName === 'string') {
    cleanPayload.tierName = sanitizeString(updates.tierName, 60) || 'Private Reserve';
  }
  if (updates.status) {
    cleanPayload.status = updates.status;
  }
  if (typeof updates.capitalInfusionUsd === 'number') {
    cleanPayload.capitalInfusionUsd = Math.max(
      0,
      Math.min(10000000, Number(updates.capitalInfusionUsd) || 0)
    );
  }
  if (typeof updates.returnPercent === 'number') {
    cleanPayload.returnPercent = Math.max(
      -100,
      Math.min(1000, Number(updates.returnPercent) || 0)
    );
  }
  if (typeof updates.nextPayoutAt === 'string' && updates.nextPayoutAt.length >= 10) {
    cleanPayload.nextPayoutAt = sanitizeString(updates.nextPayoutAt, 40);
  }
  if (typeof updates.walletAddress === 'string') {
    const cleanWallet = normalizeWalletAddress(updates.walletAddress);
    if (cleanWallet) cleanPayload.walletAddress = cleanWallet;
  }
  if (typeof updates.conciergeNote === 'string') {
    cleanPayload.conciergeNote = sanitizeString(updates.conciergeNote, 300);
  }

  try {
    await updateDoc(doc(db, 'vipAccounts', uid), cleanPayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateVipPayoutStatus(
  requestId: string,
  status: 'approved' | 'paid' | 'rejected',
  payoutTxHash?: string
): Promise<void> {
  const path = `vipPayoutRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'vipPayoutRequests', requestId), {
      status,
      payoutTxHash: sanitizeString(payoutTxHash || '', 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminCreateVipBriefing(params: {
  category: VipBriefingCategory;
  title: string;
  summary: string;
  authorLabel: string;
}): Promise<VipBriefingDoc> {
  const cleanTitle = sanitizeString(params.title, 120);
  const cleanSummary = sanitizeString(params.summary, 600);
  const cleanAuthor = sanitizeString(params.authorLabel, 60) || 'QPQ Reserve Desk';

  if (cleanTitle.length < 3 || cleanSummary.length < 5) {
    throw new Error('Title (3+ chars) and briefing summary (5+ chars) are required.');
  }

  const briefingId = `brief_${Date.now()}`;
  const path = `vipBriefings/${briefingId}`;
  const payload = {
    category: params.category,
    title: cleanTitle,
    summary: cleanSummary,
    authorLabel: cleanAuthor,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'vipBriefings', briefingId), payload);
    return { id: briefingId, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminDeleteVipBriefing(briefingId: string): Promise<void> {
  const { deleteDoc } = await import('firebase/firestore');
  const path = `vipBriefings/${briefingId}`;
  try {
    await deleteDoc(doc(db, 'vipBriefings', briefingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
