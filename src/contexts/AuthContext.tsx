
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User, signInWithCustomToken } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import type { UserProfileData } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { getFirebaseCustomTokenForWallet } from '@/lib/actions';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const DEFAULT_VSD_LITE_BALANCE = 50;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userProfile: UserProfileData | null;
  vsdLiteBalance: number;
  addVsdLite: (amount: number) => Promise<void>;
  spendVsdLite: (amount: number) => Promise<boolean>;
  linkWallet: (walletAddress: string, signature: string) => Promise<void>;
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
      console.error("Firestore not available for profile fetching. Check Firebase configuration in .env files.");
      setUserProfile(null);
      setVsdLiteBalance(0);
      toast({
        variant: "destructive",
        title: "Database Connection Error",
        description: "Could not connect to the database. Please check your Firebase project configuration."
      });
      return;
    }
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, currentUser.uid);
    try {
      const docSnap = await getDoc(profileDocRef);
      if (docSnap.exists()) {
        const profileData = docSnap.data() as UserProfileData;
        let updateData: any = {};
        let profileNeedsUpdate = false;
        
        // Check if wallet needs linking/updating
        if (linkedWalletAddress && profileData.walletAddress !== linkedWalletAddress) {
          updateData.walletAddress = linkedWalletAddress;
          profileNeedsUpdate = true;
        }

        // Check if displayName or photoURL needs updating from Google Sign-In
        if (currentUser.displayName && profileData.displayName !== currentUser.displayName) {
             updateData.displayName = currentUser.displayName;
             profileNeedsUpdate = true;
        }
        if (currentUser.photoURL && profileData.photoURL !== currentUser.photoURL) {
             updateData.photoURL = currentUser.photoURL;
             profileNeedsUpdate = true;
        }

        if (profileNeedsUpdate) {
            updateData.updatedAt = serverTimestamp();
            await updateDoc(profileDocRef, updateData);
            setUserProfile({ ...profileData, ...updateData });
        } else {
            setUserProfile(profileData);
        }

        setVsdLiteBalance(profileData.vsdLiteBalance || 0);

      } else {
        const newProfile: UserProfileData = {
          uid: currentUser.uid,
          displayName: currentUser.displayName,
          email: currentUser.email,
          walletAddress: linkedWalletAddress || null,
          vsdLiteBalance: DEFAULT_VSD_LITE_BALANCE,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          photoURL: currentUser.photoURL,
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
      toast({ 
        variant: "destructive", 
        title: "Profile Error", 
        description: "Could not load your profile. Please check your Firestore security rules to ensure reads are allowed."
      });
    }
  }, [toast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      setUser(currentUser);
      if (currentUser) {
        await fetchOrCreateUserProfile(currentUser);
      } else {
        setUserProfile(null);
        setVsdLiteBalance(0);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [fetchOrCreateUserProfile]);

  const addVsdLite = async (amount: number) => {
    if (!user || !db || amount <= 0) return;
    
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, user.uid);
    try {
      await updateDoc(profileDocRef, {
        vsdLiteBalance: increment(amount),
        updatedAt: serverTimestamp(),
      });
      
      const updatedDocSnap = await getDoc(profileDocRef);
      if (updatedDocSnap.exists()) {
          const updatedProfileData = updatedDocSnap.data() as UserProfileData;
          setUserProfile(updatedProfileData);
          setVsdLiteBalance(updatedProfileData.vsdLiteBalance || 0);
          toast({ title: "VSD Lite Added!", description: `${amount} VSD Lite credited. New balance: ${(updatedProfileData.vsdLiteBalance || 0).toLocaleString()}.` });
      }
    } catch (error) {
       console.error("Error adding VSD Lite:", error);
       toast({ variant: "destructive", title: "Balance Update Failed", description: "Could not add VSD Lite." });
    }
  };

  const spendVsdLite = async (amount: number): Promise<boolean> => {
    if (!user || !db || amount <= 0) return false;
    if (vsdLiteBalance < amount) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${amount} VSD Lite for this action.` });
      return false;
    }
    
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, user.uid);
    try {
        await updateDoc(profileDocRef, {
            vsdLiteBalance: increment(-amount),
            updatedAt: serverTimestamp()
        });
        
        const updatedDocSnap = await getDoc(profileDocRef);
        if (updatedDocSnap.exists()) {
            const updatedProfileData = updatedDocSnap.data() as UserProfileData;
            setUserProfile(updatedProfileData);
            setVsdLiteBalance(updatedProfileData.vsdLiteBalance || 0);
        }
        return true;
    } catch (error) {
        console.error("Error spending VSD Lite:", error);
        toast({ variant: "destructive", title: "Transaction Failed", description: "Could not spend VSD Lite." });
        return false;
    }
  };

  const linkWallet = async (walletAddress: string, signature: string) => {
    if (!auth || !db) {
      toast({ variant: "destructive", title: "Service Error", description: "Authentication or database service not available."});
      return;
    }
    setLoading(true);
    try {
      // This part remains a simulation, as the server action is conceptual.
      const customToken = await getFirebaseCustomTokenForWallet(walletAddress, signature);
      
      const userCredential = await signInWithCustomToken(auth, customToken);
      
      await fetchOrCreateUserProfile(userCredential.user, walletAddress);

      toast({ title: "Wallet Linked!", description: `Wallet ${walletAddress.substring(0,6)}...${walletAddress.substring(walletAddress.length-4)} is now associated with your account.`});
    } catch (error) {
      console.error("Error linking wallet:", error);
      toast({ variant: "destructive", title: "Wallet Link Failed", description: (error as Error).message });
    } finally {
        setLoading(false);
    }
  };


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
