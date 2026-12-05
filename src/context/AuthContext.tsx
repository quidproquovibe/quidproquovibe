import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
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
  setCapturedRefCode: (code: string) => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  completeRegistration: (params: {
    displayName: string;
    telegramHandle: string;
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
  const [capturedRefCode, setCapturedRefCodeState] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    const params = new URLSearchParams(window.location.search);
    const urlRef = normalizeReferralCode(params.get('ref') || '');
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

  const setCapturedRefCode = (raw: string) => {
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
  };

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
      } else {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      await loadProfileAndAdmin(firebaseUser);
    });
    return unsub;
  }, [loadProfileAndAdmin]);

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    return cred.user;
  };

  const signOutUser = async () => {
    await signOut(auth);
    setMemberProfile(null);
    setIsAdmin(false);
  };

  const refreshProfile = async () => {
    await loadProfileAndAdmin(auth.currentUser);
  };

  const completeRegistration = async (params: {
    displayName: string;
    telegramHandle: string;
    accountType: 'affiliate' | 'starter_pending';
    pathway: MemberPathway;
    sponsorCodeOverride?: string;
  }) => {
    const current = auth.currentUser;
    if (!current || !current.email) return null;

    const existing = await fetchMemberProfile(current.uid);
    if (existing) {
      setMemberProfile(existing);
      return existing;
    }

    const created = await createMemberAccount({
      uid: current.uid,
      displayName: params.displayName || current.displayName || 'Member',
      email: current.email,
      telegramHandle: params.telegramHandle,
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
        setCapturedRefCode,
        signInWithGoogle,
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
