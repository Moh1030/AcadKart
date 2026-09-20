import { createContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/config/firebase';
import {
  fetchOwnUserDoc,
  fetchUserDoc,
  createUserDoc,
  signInWithEmail,
  signUpWithEmail,
  signInWithGooglePopup,
  signOutUser,
  updateUserProfile,
} from '@/features/auth/services/auth.service';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          await firebaseUser.getIdToken(true);
        } catch (e) {
          console.warn('Failed to refresh ID token:', e);
        }
        try {
          const userData = await fetchOwnUserDoc(firebaseUser.uid);
          if (userData) {
            setUser({ ...userData, emailVerified: firebaseUser.emailVerified });
          } else {
            const fallback = { id: firebaseUser.uid, name: firebaseUser.displayName || 'Acadkart User', email: firebaseUser.email || '', college: '', avatarUrl: '', verified: false, rating: 0, ratingCount: 0, location: null, joinedAt: Date.now() };
            await createUserDoc(firebaseUser.uid, fallback);
            setUser({ ...fallback, emailVerified: firebaseUser.emailVerified });
          }
        } catch (e) {
          console.warn('Failed to read/write user doc:', e);
        }
      } else {
        setUser(null);
      }
      loading && setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signIn = async (email, password) => {
    await signInWithEmail(email, password);
  };

  const signUp = async (fullName, email, password, college, phone, collegeIdNo, referralCode) => {
    const cred = await signUpWithEmail(email, password, fullName);
    try {
      await cred.user.getIdToken(true);
    } catch (e) {
      console.warn('Failed to refresh ID token:', e);
    }
    const newUser = { id: cred.user.uid, name: fullName, email, college, avatarUrl: '', verified: false, rating: 5.0, ratingCount: 0, location: null, joinedAt: Date.now(), fullName, phone, collegeIdNo: collegeIdNo || '', referralCode: referralCode || '' };
    try {
      await createUserDoc(cred.user.uid, newUser);
    } catch (e) {
      console.warn('Failed to write user doc:', e);
    }
    setUser({ ...newUser, emailVerified: cred.user.emailVerified });
  };

  const signUpWithGoogle = async () => {
    const cred = await signInWithGooglePopup();
    try {
      await cred.user.getIdToken(true);
    } catch (e) {
      console.warn('Failed to refresh ID token:', e);
    }
    let snapData = null;
    try {
      snapData = await fetchOwnUserDoc(cred.user.uid);
    } catch (e) {
      console.warn('Failed to read user doc:', e);
    }
    if (!snapData) {
      const newUser = { id: cred.user.uid, name: cred.user.displayName || 'Acadkart User', email: cred.user.email || '', college: '', avatarUrl: cred.user.photoURL || '', verified: false, rating: 5.0, ratingCount: 0, location: null, joinedAt: Date.now(), fullName: cred.user.displayName || 'Acadkart User', phone: cred.user.phoneNumber || '', collegeIdNo: '', referralCode: '' };
      try {
        await createUserDoc(cred.user.uid, newUser);
      } catch (e) {
        console.warn('Failed to write user doc:', e);
      }
      setUser({ ...newUser, emailVerified: cred.user.emailVerified });
    } else {
      setUser({ ...snapData, emailVerified: cred.user.emailVerified });
    }
  };

  const signOut = async () => {
    await signOutUser();
    setUser(null);
  };

  const updateProfile = async (updates) => {
    if (!user) return;
    const next = { ...user, ...updates };
    await updateUserProfile(user.id, updates);
    setUser(next);
  };

  const refreshUser = async () => {
    const fu = auth.currentUser; if (!fu) return;
    await fu.reload(); await fu.getIdToken(true);
    const data = await fetchOwnUserDoc(fu.uid);
    if (data) setUser({ ...data, emailVerified: fu.emailVerified });
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signUpWithGoogle, signOut, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
