import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCustomToken,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { SITE_CONFIG } from '../config/site';
import {
  connectAndVerifyEvmWallet,
  Eip1193Provider,
} from '../lib/evmWallet';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
} from '../lib/firebase';
import {
  createMemberAccount,
  fetchMemberProfile,
  isValidReferralCodeFormat,
  MemberPathway,
  MemberProfile,
  normalizeReferralCode,
  updateMemberFields,
} from '../services/firestoreService';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  memberProfile: MemberProfile | null;
  profileLoading: boolean;
  isAdmin: boolean;
  capturedRefCode: string;
  telegramAuthConfigured: boolean;
  connectedWalletAddress: string;
  setCapturedRefCode: (code: string) => void;
  signInWithGoogle: () => Promise<User | null>;
  signInWithTelegram: (initData: string) => Promise<User | null>;
  signInWithEvmWallet: (provider?: Eip1193Provider) => Promise<{ user: User; address: string }>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  completeRegistration: (params: {
    displayName: string;
    email?: string;
    telegramHandle: string;
    walletAddress?: string;
    accountType: 'affiliate' | 'starter_pending';
    pathway: MemberPathway;
    sponsorCodeOverride?: string;
  }) => Promise<MemberProfile | null>;
  saveQuestsProgress: (questIds: string[], xp: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const REF_STORAGE_KEY = 'qpq_captured_ref_code';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingWalletAddress, setPendingWalletAddress] = useState('');

  const telegramAuthConfigured = Boolean(SITE_CONFIG.integrations.telegramAuthEndpoint);
  const connectedWalletAddress = memberProfile?.walletAddress || pendingWalletAddress;

  const [capturedRefCode, setCapturedRefCodeState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const urlRef = normalizeReferralCode(
      params.get('ref') ||
        window.Telegram?.WebApp?.initDataUnsafe?.start_param ||
        ''
    );
    if (isValidReferralCodeFormat(urlRef)) {
      try {
        window.localStorage.setItem(REF_STORAGE_KEY, urlRef);
      } catch {
        // ignore storage errors
      }
      return urlRef;
    }
    try {
      const saved = window.localStorage.getItem(REF_STORAGE_KEY) || '';
      return isValidReferralCodeFormat(saved) ? saved : '';
    } catch {
      return '';
    }
  });

  const setCapturedRefCode = useCallback((raw: string) => {
    const clean = normalizeReferralCode(raw);
    setCapturedRefCodeState(clean);
    try {
      if (clean) {
        window.localStorage.setItem(REF_STORAGE_KEY, clean);
      } else {
        window.localStorage.removeItem(REF_STORAGE_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const startParam = normalizeReferralCode(
      window.Telegram?.WebApp?.initDataUnsafe?.start_param || ''
    );
    if (isValidReferralCodeFormat(startParam) && !capturedRefCode) {
      setCapturedRefCode(startParam);
    }
  }, [capturedRefCode, setCapturedRefCode]);

  const loadProfileAndAdmin = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setMemberProfile(null);
      setIsAdmin(false);
      return;
    }

    setProfileLoading(true);
    try {
      const profile = await fetchMemberProfile(firebaseUser.uid);
      setMemberProfile(profile);

      if (
        firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL &&
        firebaseUser.emailVerified
      ) {
        setIsAdmin(true);
      } else if (firebaseUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    getRedirectResult(auth).catch(() => {
      // Ignore silent redirect check failures
    });
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      await loadProfileAndAdmin(firebaseUser);
    });
    return unsub;
  }, [loadProfileAndAdmin]);

  const signInWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      return cred.user;
    } catch (err) {
      const code =
        typeof err === 'object' && err && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const message = err instanceof Error ? err.message : String(err);

      if (code === 'auth/popup-blocked' || message.includes('popup-blocked')) {
        const isTopWindow = typeof window !== 'undefined' && window.self === window.top;
        if (isTopWindow) {
          await signInWithRedirect(auth, googleProvider);
          return null;
        }
        throw new Error(
          'Your browser blocked the Google Sign-In popup inside this preview frame. Allow popups in your address bar, or open the live site in a full browser tab.'
        );
      }

      if (code === 'auth/unauthorized-domain') {
        throw new Error(
          'This domain is not yet added under Firebase Console -> Authentication -> Settings -> Authorized domains.'
        );
      }

      throw err;
    }
  };

  const signInWithTelegram = useCallback(
    async (initData: string) => {
      const endpoint = SITE_CONFIG.integrations.telegramAuthEndpoint.replace(/\/+$/, '');
      if (!endpoint) {
        throw new Error(
          'Telegram Sign-In endpoint is not connected yet. Deploy workers/telegram-bot-worker.js and set VITE_TELEGRAM_AUTH_ENDPOINT, or open in an external browser for Google Sign-In.'
        );
      }
      if (!initData) {
        throw new Error('Open this Mini App inside Telegram to sign in with Telegram.');
      }

      const response = await fetch(`${endpoint}/auth/telegram`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initData }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || (!payload.token && !payload.verified)) {
        throw new Error(payload.error || 'Telegram verification failed.');
      }

      if (payload.startParam && isValidReferralCodeFormat(payload.startParam)) {
        setCapturedRefCode(payload.startParam);
      }

      if (payload.token) {
        const cred = await signInWithCustomToken(auth, payload.token);
        return cred.user;
      }

      try {
        const cred = await signInAnonymously(auth);
        const tgDisplayName = [
          payload.user?.firstName,
          payload.user?.lastName,
        ]
          .filter(Boolean)
          .join(' ')
          .trim() || (payload.user?.username ? `@${payload.user.username}` : 'Telegram Member');

        if (!cred.user.displayName && tgDisplayName) {
          await updateProfile(cred.user, { displayName: tgDisplayName }).catch(() => {});
        }
        return cred.user;
      } catch (firebaseErr) {
        const msg =
          firebaseErr instanceof Error ? firebaseErr.message : String(firebaseErr);
        if (
          msg.includes('operation-not-allowed') ||
          msg.includes('admin-restricted-operation')
        ) {
          throw new Error(
            'Enable Anonymous sign-in in Firebase Console -> Authentication -> Sign-in method -> Anonymous.'
          );
        }
        throw firebaseErr;
      }
    },
    [setCapturedRefCode]
  );

  const signInWithEvmWallet = useCallback(
    async (provider?: Eip1193Provider) => {
      const { address, shortAddress } = await connectAndVerifyEvmWallet(provider);
      setPendingWalletAddress(address);

      let activeUser = auth.currentUser;
      if (!activeUser) {
        try {
          const cred = await signInAnonymously(auth);
          activeUser = cred.user;
          if (!activeUser.displayName && shortAddress) {
            await updateProfile(activeUser, { displayName: shortAddress }).catch(() => {});
          }
        } catch (firebaseErr) {
          const msg =
            firebaseErr instanceof Error ? firebaseErr.message : String(firebaseErr);
          if (
            msg.includes('operation-not-allowed') ||
            msg.includes('admin-restricted-operation')
          ) {
            throw new Error(
              'Enable Anonymous sign-in in Firebase Console -> Authentication -> Sign-in method -> Anonymous.'
            );
          }
          throw firebaseErr;
        }
      } else {
        const existingProfile = await fetchMemberProfile(activeUser.uid).catch(() => null);
        if (existingProfile) {
          await updateMemberFields(activeUser.uid, { walletAddress: address });
          setMemberProfile({ ...existingProfile, walletAddress: address });
        }
      }

      return { user: activeUser, address };
    },
    []
  );

  const signOutUser = async () => {
    await signOut(auth);
    setMemberProfile(null);
    setPendingWalletAddress('');
    setIsAdmin(false);
  };

  const refreshProfile = async () => {
    await loadProfileAndAdmin(auth.currentUser);
  };

  const completeRegistration = async (params: {
    displayName: string;
    email?: string;
    telegramHandle: string;
    walletAddress?: string;
    accountType: 'affiliate' | 'starter_pending';
    pathway: MemberPathway;
    sponsorCodeOverride?: string;
  }) => {
    const current = auth.currentUser;
    if (!current) return null;

    const resolvedWallet = (params.walletAddress || pendingWalletAddress || '').trim();
    const existing = await fetchMemberProfile(current.uid);
    if (existing) {
      if (resolvedWallet && existing.walletAddress !== resolvedWallet) {
        await updateMemberFields(current.uid, { walletAddress: resolvedWallet });
        const updated = { ...existing, walletAddress: resolvedWallet };
        setMemberProfile(updated);
        return updated;
      }
      setMemberProfile(existing);
      return existing;
    }

    const fallbackEmail = resolvedWallet
      ? `${resolvedWallet.toLowerCase()}@wallet.quidproquo.local`
      : `${current.uid}@telegram.quidproquo.local`;

    const resolvedEmail = (
      params.email?.trim() ||
      current.email ||
      fallbackEmail
    ).slice(0, 120);

    const created = await createMemberAccount({
      uid: current.uid,
      displayName: params.displayName || current.displayName || 'quidproquo. Member',
      email: resolvedEmail,
      telegramHandle: params.telegramHandle,
      walletAddress: resolvedWallet,
      accountType: params.accountType,
      pathway: params.pathway,
      referredByCodeRaw: params.sponsorCodeOverride ?? capturedRefCode,
    });
    setMemberProfile(created);
    return created;
  };

  const saveQuestsProgress = async (questIds: string[], xp: number) => {
    const current = auth.currentUser;
    if (!current || !memberProfile) return;
    setMemberProfile((prev) =>
      prev ? { ...prev, completedQuestIds: questIds, xp } : prev
    );
    await updateMemberFields(current.uid, {
      completedQuestIds: questIds,
      xp,
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        memberProfile,
        profileLoading,
        isAdmin,
        capturedRefCode,
        telegramAuthConfigured,
        connectedWalletAddress,
        setCapturedRefCode,
        signInWithGoogle,
        signInWithTelegram,
        signInWithEvmWallet,
        signOutUser,
        refreshProfile,
        completeRegistration,
        saveQuestsProgress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
