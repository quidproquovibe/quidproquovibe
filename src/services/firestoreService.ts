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
  const candidateSponsor = normalizeReferralCode(params.referredByCodeRaw);
  if (candidateSponsor && isValidReferralCodeFormat(candidateSponsor)) {
    const sponsorDoc = await resolveReferralCode(candidateSponsor);
    if (sponsorDoc && sponsorDoc.ownerUid !== params.uid) {
      sponsorCode = sponsorDoc.code;
      sponsorUid = sponsorDoc.ownerUid;
    }
  }

  const batch = writeBatch(db);
  const now = serverTimestamp();

  const codeRef = doc(db, 'referralCodes', uniqueCode);
  batch.set(codeRef, {
    code: uniqueCode,
    ownerUid: params.uid,
    ownerLabel: safeName.slice(0, 60),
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
