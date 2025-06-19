
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User, signInWithCustomToken } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import type { UserProfileData } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
// Placeholder for a future web3 library if you integrate MetaMask directly for signing
// import { ethers } from 'ethers';
import { getFirebaseCustomTokenForWallet } from '@/lib/actions'; // Simulated action

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const DEFAULT_VSD_LITE_BALANCE = 50;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userProfile: UserProfileData | null;
  vsdLiteBalance: number;
  addVsdLite: (amount: number) => Promise<void>;
  spendVsdLite: (amount: number) => Promise<boolean>; // Returns true if successful
  linkWallet: (walletAddress: string, signature: string) => Promise<void>; // For wallet-Firebase linking
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [vsdLiteBalance, setVsdLiteBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchOrCreateUserProfile = useCallback(async (currentUser: User, linkedWalletAddress?: string | null) => {
    if (!db) {
      console.error("Firestore not available for profile fetching.");
      setUserProfile(null);
      setVsdLiteBalance(0);
      return;
    }
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, currentUser.uid);
    try {
      const docSnap = await getDoc(profileDocRef);
      if (docSnap.exists()) {
        const profileData = docSnap.data() as UserProfileData;
        // Update wallet address if it's newly linked or different and provided
        if (linkedWalletAddress && profileData.walletAddress !== linkedWalletAddress) {
          await updateDoc(profileDocRef, { walletAddress: linkedWalletAddress, updatedAt: serverTimestamp() });
          setUserProfile({ ...profileData, walletAddress: linkedWalletAddress });
        } else {
          setUserProfile(profileData);
        }
        setVsdLiteBalance(profileData.vsdLiteBalance || 0);
      } else {
        // Create new profile
        const newProfile: UserProfileData = {
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          email: currentUser.email,
          walletAddress: linkedWalletAddress || null,
          vsdLiteBalance: DEFAULT_VSD_LITE_BALANCE,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(profileDocRef, newProfile);
        setUserProfile(newProfile);
        setVsdLiteBalance(newProfile.vsdLiteBalance);
        toast({ title: "Welcome!", description: `Your account has been created with ${DEFAULT_VSD_LITE_BALANCE} VSD Lite.` });
      }
    } catch (error) {
      console.error("Error fetching/creating user profile:", error);
      setUserProfile(null);
      setVsdLiteBalance(0);
      toast({ variant: "destructive", title: "Profile Error", description: "Could not load your profile." });
    }
  }, [toast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Check if this login was due to custom token (wallet link)
        // This is a bit tricky to detect directly. Assume fetchOrCreateUserProfile handles updates.
        await fetchOrCreateUserProfile(currentUser);
      } else {
        setUserProfile(null);
        setVsdLiteBalance(0);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [fetchOrCreateUserProfile]);

  const updateBalanceInFirestore = async (newBalance: number): Promise<boolean> => {
    if (!user || !db) return false;
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, user.uid);
    try {
      await updateDoc(profileDocRef, {
        vsdLiteBalance: newBalance,
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      console.error("Error updating VSD Lite balance in Firestore:", error);
      toast({ variant: "destructive", title: "Balance Update Failed", description: "Could not save balance change to cloud." });
      return false;
    }
  };

  const addVsdLite = async (amount: number) => {
    if (!user || amount <= 0) return;
    const newBalance = vsdLiteBalance + amount;
    const success = await updateBalanceInFirestore(newBalance);
    if (success) {
      setVsdLiteBalance(newBalance);
      setUserProfile(prev => prev ? ({ ...prev, vsdLiteBalance: newBalance }) : null);
      toast({ title: "VSD Lite Added!", description: `${amount} VSD Lite credited to your account.` });
    }
  };

  const spendVsdLite = async (amount: number): Promise<boolean> => {
    if (!user || amount <= 0) return false;
    if (vsdLiteBalance < amount) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${amount} VSD Lite for this action.` });
      return false;
    }
    const newBalance = vsdLiteBalance - amount;
    const success = await updateBalanceInFirestore(newBalance);
    if (success) {
      setVsdLiteBalance(newBalance);
      setUserProfile(prev => prev ? ({ ...prev, vsdLiteBalance: newBalance }) : null);
      return true;
    }
    return false;
  };

  // Conceptual: Link Wallet to Firebase Account
  const linkWallet = async (walletAddress: string, signature: string) => {
    if (!auth || !db) {
      toast({ variant: "destructive", title: "Service Error", description: "Authentication or database service not available."});
      return;
    }
    setLoading(true);
    try {
      // Step 1: Get custom Firebase token from your backend (simulated via action)
      // This action would, in a real backend, verify the signature
      const customToken = await getFirebaseCustomTokenForWallet(walletAddress, signature);

      // Step 2: Sign in to Firebase with the custom token
      const userCredential = await signInWithCustomToken(auth, customToken);
      const linkedUser = userCredential.user;
      setUser(linkedUser); // Update user in context

      // Step 3: Update/Create user profile with the walletAddress
      await fetchOrCreateUserProfile(linkedUser, walletAddress);

      toast({ title: "Wallet Linked!", description: `Wallet ${walletAddress.substring(0,6)}...${walletAddress.substring(walletAddress.length-4)} linked to your Firebase account.`});
    } catch (error) {
      console.error("Error linking wallet:", error);
      toast({ variant: "destructive", title: "Wallet Link Failed", description: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };


  if (loading && !user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-xl">Initializing Authentication...</p>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading, userProfile, vsdLiteBalance, addVsdLite, spendVsdLite, linkWallet }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

    