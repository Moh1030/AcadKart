import { createContext, useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';
import {
  fetchOwnUserDoc,
  subscribeToUserDoc,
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
      return null;
    }

    try {
      await firebaseUser.getIdToken(true);
    } catch (err) {
      console.error('[auth] Failed to refresh ID token:', { code: err?.code, message: err?.message });
    }

    try {
      const userData = await fetchOwnUserDoc(firebaseUser.uid);
      if (userData) {
        const nextUser = {
          ...userData,
          verified: userData.verified === true,
          emailVerified: firebaseUser.emailVerified,
          profileIncomplete: false,
        };
        setUser(nextUser);
        setAuthError(null);
        return nextUser;
      } else {
        const fallback = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'Acadkart User',
          email: firebaseUser.email || '',
          college: '',
          collegeState: '',
          collegeCity: '',
          avatarUrl: firebaseUser.photoURL || '',
          verified: false,
          rating: 0,
          ratingCount: 0,
          location: null,
          joinedAt: Date.now(),
        };
        await createUserDoc(firebaseUser.uid, fallback);
        const nextUser = { ...fallback, emailVerified: firebaseUser.emailVerified, profileIncomplete: false };
        setUser(nextUser);
        setAuthError(null);
        return nextUser;
      }
    } catch (err) {
      console.error('[auth] Failed to load/create user profile doc:', {
        code: err?.code || 'unknown',
        message: err?.message,
      });
      const fb = makeFallbackUser(firebaseUser);
      setUser(fb);
      setAuthError("We couldn't load your profile.");
      return fb;
    }
  }, []);

  useEffect(() => {
    let unsubUserDoc = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubUserDoc) {
        unsubUserDoc();
        unsubUserDoc = null;
      }

      try {
        await hydrateUser(firebaseUser);
      } finally {
        setLoading(false);
      }

      // Live-sync public user fields (verified, rating, ratingCount, name, college, avatarUrl)
      if (firebaseUser) {
        unsubUserDoc = subscribeToUserDoc(
          firebaseUser.uid,
          (publicData) => {
            if (!publicData) {
              if (import.meta.env.DEV) {
                console.warn('[auth:dev] users doc missing:', {
                  projectId: auth?.app?.options?.projectId,
                  uid: firebaseUser.uid,
                });
              }
              return;
            }
            if (import.meta.env.DEV) {
              console.info('[auth:dev] users doc synced:', {
                projectId: auth?.app?.options?.projectId,
                uid: firebaseUser.uid,
                verified: publicData.verified,
                verifiedType: typeof publicData.verified,
                keys: Object.keys(publicData),
              });
            }
            if (publicData.verified !== undefined && typeof publicData.verified !== 'boolean') {
              console.warn(
                `[auth] users/${firebaseUser.uid}.verified must be boolean true/false (got ${typeof publicData.verified}: ${JSON.stringify(publicData.verified)})`
              );
            }
            setUser((prev) => {
              if (!prev || prev.id !== firebaseUser.uid) return prev;
              return {
                ...prev,
                ...publicData,
                verified: publicData.verified === true,
                emailVerified: auth.currentUser?.emailVerified ?? prev.emailVerified,
                profileIncomplete: false,
              };
            });
            setAuthError(null);
          },
          (err) => {
            console.warn('[auth] Live user doc listener error:', { code: err?.code, message: err?.message });
          }
        );
      }
    });

    return () => {
      if (unsubUserDoc) unsubUserDoc();
      unsubscribe();
    };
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

  const signUp = async (
    fullName,
    email,
    password,
    college,
    phone,
    collegeIdNo,
    referralCode,
    collegeState = '',
    collegeCity = ''
  ) => {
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
      collegeState,
      collegeCity,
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
          collegeState: '',
          collegeCity: '',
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
    if (!fu) return null;
    await fu.reload();
    await fu.getIdToken(true);
    return await hydrateUser(fu);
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
