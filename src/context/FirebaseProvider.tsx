import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  auth,
  isUserAdmin,
  signInWithGoogle as googleSignIn,
  signOutFirebase as firebaseSignOut,
} from '../lib/firebase';

interface FirebaseContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  signInWithGoogle: () => Promise<User>;
  signOutFirebase: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        const admin = await isUserAdmin(user);
        setIsFirebaseAdmin(admin);
      } else {
        setIsFirebaseAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = async (): Promise<User> => {
    const user = await googleSignIn();
    const admin = await isUserAdmin(user);
    setFirebaseUser(user);
    setIsFirebaseAdmin(admin);
    return user;
  };

  const signOutFirebase = async (): Promise<void> => {
    await firebaseSignOut();
    setFirebaseUser(null);
    setIsFirebaseAdmin(false);
  };

  return (
    <FirebaseContext.Provider
      value={{
        authReady,
        firebaseUser,
        isFirebaseAdmin,
        signInWithGoogle,
        signOutFirebase,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}
