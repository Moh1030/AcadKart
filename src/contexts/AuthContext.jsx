import { createContext, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';
import {
  fetchOwnUserDoc,
  createUserDoc,
  signInWithEmail,
  signUpWithEmail,
  signInWithGooglePopup,
  signOutUser,
  updateUserProfile,
} from '@/features/auth/services/auth.service';

export const AuthContext = createContext(null);

function makeFallbackUser(firebaseUser) {
  return {
    id: firebaseUser.uid,
    name: firebaseUser.displayName || 'Acadkart User',
    avatarUrl: firebaseUser.photoURL || '',
    college: '',
    verified: false,
    emailVerified: firebaseUser.emailVerified,
    email: firebaseUser.email || '',
    profileIncomplete: true,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const hydrateUser = useCallback(async (firebaseUser) => {
    if (!firebaseUser) {
      setUser(null);
      setAuthError(null);
      return;
    }

    try {
      await firebaseUser.getIdToken(true);
    } catch (err) {
      console.error('[auth] Failed to refresh ID token:', { code: err?.code, message: err?.message });
    }

    try {
      const userData = await fetchOwnUserDoc(firebaseUser.uid);
      if (userData) {
        setUser({ ...userData, emailVerified: firebaseUser.emailVerified, profileIncomplete: false });
        setAuthError(null);
      } else {
        const fallback = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'Acadkart User',
          email: firebaseUser.email || '',
          college: '',
          avatarUrl: firebaseUser.photoURL || '',
          verified: false,
          rating: 0,
          ratingCount: 0,
          location: null,
          joinedAt: Date.now(),
        };
        await createUserDoc(firebaseUser.uid, fallback);
        setUser({ ...fallback, emailVerified: firebaseUser.emailVerified, profileIncomplete: false });
        setAuthError(null);
      }
    } catch (err) {
      console.error('[auth] Failed to load/create user profile doc:', {
        code: err?.code || 'unknown',
        message: err?.message,
      });
      setUser(makeFallbackUser(firebaseUser));
      setAuthError("We couldn't load your profile.");
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        await hydrateUser(firebaseUser);
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [hydrateUser]);

  const retryAuth = useCallback(async () => {
    setLoading(true);
    try {
      const fu = auth.currentUser;
      if (fu) {
        await fu.reload().catch(() => {});
      }
      await hydrateUser(auth.currentUser);
    } finally {
      setLoading(false);
    }
  }, [hydrateUser]);

  const signIn = async (email, password) => {
    await signInWithEmail(email, password);
  };

  const signUp = async (fullName, email, password, college, phone, collegeIdNo, referralCode) => {
    const cred = await signUpWithEmail(email, password, fullName);
    try {
      await cred.user.getIdToken(true);
    } catch (e) {
      console.error('[auth] Failed to refresh ID token after signUp:', { code: e?.code, message: e?.message });
    }
    const newUser = {
      id: cred.user.uid,
      name: fullName,
      email,
      college,
      avatarUrl: '',
      verified: false,
      rating: 5.0,
      ratingCount: 0,
      location: null,
      joinedAt: Date.now(),
      fullName,
      phone,
      collegeIdNo: collegeIdNo || '',
      referralCode: referralCode || '',
    };
    try {
      await createUserDoc(cred.user.uid, newUser);
      setUser({ ...newUser, emailVerified: cred.user.emailVerified, profileIncomplete: false });
      setAuthError(null);
    } catch (err) {
      console.error('[auth] Failed to write user doc after signUp:', { code: err?.code, message: err?.message });
      setUser({ ...newUser, emailVerified: cred.user.emailVerified, profileIncomplete: true });
      setAuthError("We couldn't load your profile.");
    }
  };

  const signUpWithGoogle = async () => {
    const cred = await signInWithGooglePopup();
    try {
      await cred.user.getIdToken(true);
    } catch (e) {
      console.error('[auth] Failed to refresh ID token after Google sign-in:', { code: e?.code, message: e?.message });
    }
    try {
      const snapData = await fetchOwnUserDoc(cred.user.uid);
      if (!snapData) {
        const newUser = {
          id: cred.user.uid,
          name: cred.user.displayName || 'Acadkart User',
          email: cred.user.email || '',
          college: '',
          avatarUrl: cred.user.photoURL || '',
          verified: false,
          rating: 5.0,
          ratingCount: 0,
          location: null,
          joinedAt: Date.now(),
          fullName: cred.user.displayName || 'Acadkart User',
          phone: cred.user.phoneNumber || '',
          collegeIdNo: '',
          referralCode: '',
        };
        await createUserDoc(cred.user.uid, newUser);
        setUser({ ...newUser, emailVerified: cred.user.emailVerified, profileIncomplete: false });
      } else {
        setUser({ ...snapData, emailVerified: cred.user.emailVerified, profileIncomplete: false });
      }
      setAuthError(null);
    } catch (err) {
      console.error('[auth] Failed to load/write user doc after Google sign-in:', { code: err?.code, message: err?.message });
      setUser(makeFallbackUser(cred.user));
      setAuthError("We couldn't load your profile.");
    }
  };

  const signOut = async () => {
    await signOutUser();
    setUser(null);
    setAuthError(null);
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    const next = { ...user, ...updates };
    await updateUserProfile(user.id, updates);
    setUser(next);
  };

  const refreshUser = async () => {
    const fu = auth.currentUser;
    if (!fu) return;
    await fu.reload();
    await fu.getIdToken(true);
    await hydrateUser(fu);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        retryAuth,
        signIn,
        signUp,
        signUpWithGoogle,
        signOut,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
