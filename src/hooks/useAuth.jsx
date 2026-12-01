import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCredential,
  signOut,
} from 'firebase/auth';
import { auth } from '../lib/firebase';

const AuthContext = createContext(null);

function snapshot(user) {
  if (!user) return null;
  return {
    uid: user.uid,
    isAnonymous: user.isAnonymous,
    email: user.email,
    displayName: user.displayName,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!auth);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!auth) return undefined;
    // Everyone gets a board right away: if nobody is signed in we create an
    // anonymous account, which Firebase remembers in this browser.
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(snapshot(firebaseUser));
        setError(null);
        setReady(true);
      } else {
        setUser(null);
        signInAnonymously(auth).catch((err) => {
          setError(err);
          setReady(true);
        });
      }
    });
  }, []);

  // Stretch goal: keep the same uid (and all boards) by linking the guest
  // account to Google. If that Google account already has boards, switch to it.
  const connectGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    try {
      await linkWithPopup(auth.currentUser, provider);
      await auth.currentUser.reload();
      setUser(snapshot(auth.currentUser));
      return 'linked';
    } catch (err) {
      if (err.code === 'auth/credential-already-in-use') {
        const credential = GoogleAuthProvider.credentialFromError(err);
        await signInWithCredential(auth, credential);
        return 'switched';
      }
      throw err;
    }
  }, []);

  const signOutUser = useCallback(() => signOut(auth), []);

  const value = useMemo(
    () => ({ user, ready, error, connectGoogle, signOutUser }),
    [user, ready, error, connectGoogle, signOutUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}