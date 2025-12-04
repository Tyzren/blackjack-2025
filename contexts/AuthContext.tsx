'use client'

import { createContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import {
  signUpWithEmail as firebaseSignUp,
  signInWithEmail as firebaseSignIn,
  signInWithGoogle as firebaseGoogleSignIn,
  signOut as firebaseSignOut,
  getUserData,
  updateUserDocument,
  addChipsToUser,
} from '@/lib/firebase/auth';
import { AuthContextType, UserData } from '@/lib/firebase/types';

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  loading: true,
  signUpWithEmail: async () => {},
  signInWithEmail: async () => {},
  signInWithGoogle: async () => {},
  signOut: async () => {},
  addChips: async () => {},
});

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [loading, setLoading] = useState<boolean>(true); // Changed to true

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUser(user);
                await updateUserDocument(user.uid, {
                    lastLogin: Date.now(),
                });

                const userRef = doc(db, 'users', user.uid);
                const unsubscribeUser = onSnapshot(userRef, (snapshot) => {
                    if (snapshot.exists()) {
                        setUserData(snapshot.data() as UserData);
                    }
                    setLoading(false);
                });

                return () => unsubscribeUser();
            } else {
                setUser(null);
                setUserData(null);
                setLoading(false);
            }
        });

        return () => unsubscribe();
    }, []);

    const signUpWithEmail = async (
        email: string,
        password: string,
        displayName: string
    ): Promise<void> => {
        setLoading(true);
        try {
            await firebaseSignUp(email, password, displayName);
        } finally {
            setLoading(false);
        }
    };

    const signInWithEmail = async (email: string, password: string): Promise<void> => {
        setLoading(true);
        try {
            await firebaseSignIn(email, password);
        } finally {
            setLoading(false);
        }
    };

    const signInWithGoogle = async (): Promise<void> => {
        setLoading(true);
        try {
            await firebaseGoogleSignIn();
        } finally {
            setLoading(false);
        }
    };

    const signOut = async (): Promise<void> => {
        setLoading(true);
        try {
            await firebaseSignOut();
        } finally {
            setLoading(false);
        }
    };

    const addChips = async (amount: number): Promise<void> => {
        if (!user) return;
        setLoading(true);
        try {
            await addChipsToUser(user.uid, amount);
        } finally {
            setLoading(false);
        }
    };

    const value: AuthContextType = {
        user,
        userData,
        loading,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        signOut,
        addChips,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}