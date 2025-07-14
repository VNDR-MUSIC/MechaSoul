
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, type User, signInWithCustomToken } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, increment } from 'firebase/firestore';
import type { UserProfileData } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { PageTitle } from '@/components/game/PageTitle';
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

const MissingConfigError = () => (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <PageTitle 
        title="Firebase Connection Error" 
        subtitle="The application could not connect to the database."
        icon={<AlertTriangle size={36} className="text-destructive" />}
      />
      <div className="bg-card/80 backdrop-blur-md p-6 rounded-lg border border-destructive/50 space-y-4">
        <p className="text-lg text-foreground">
          This is a configuration issue, not a bug in the code. Please complete the following two steps:
        </p>
        <ol className="list-decimal list-inside space-y-4 text-muted-foreground">
          <li>
            <strong className="text-foreground">Check Your Environment Variables:</strong> Ensure your <code className="bg-muted px-1 py-0.5 rounded font-mono text-sm">.env</code> file is correctly populated with all values from your Firebase project settings. The app is trying to connect to project: <br />
            <strong className="text-amber-400 font-mono bg-muted p-1 rounded mt-1 inline-block">{process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "PROJECT ID NOT FOUND"}</strong>
            <br/>If this is wrong or says "NOT FOUND", your <code className="bg-muted px-1 py-0.5 rounded font-mono text-sm">.env</code> file is the problem.
          </li>
          <li>
            <strong className="text-foreground">Create the Firestore Database:</strong> Even with correct variables, the database itself must be created.
            <ul className="list-disc list-inside pl-6 mt-2 text-sm">
                <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">Firebase Console</a>.</li>
                <li>Select your project (<strong className="text-amber-400">{process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "your-project-id"}</strong>).</li>
                <li>In the left menu under "Build", click <strong className="text-foreground">"Firestore Database"</strong>.</li>
                <li>Click the <strong className="text-foreground">"Create database"</strong> button and follow the setup steps (starting in "Production mode" is recommended).</li>
            </ul>
          </li>
        </ol>
        <p className="text-sm text-foreground/80 font-semibold text-center pt-2">
          After completing these steps, you must restart your development server for the changes to take effect.
        </p>
      </div>
    </div>
);


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [vsdLiteBalance, setVsdLiteBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const { toast } = useToast();

  const fetchOrCreateUserProfile = useCallback(async (currentUser: User, linkedWalletAddress?: string | null) => {
    if (!db) {
        console.error("Firestore DB object is null. Cannot fetch/create user profile.");
        setDbError(true);
        return null; // Return null on error
    }
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, currentUser.uid);
    try {
      const docSnap = await getDoc(profileDocRef);
      if (docSnap.exists()) {
        const profileData = docSnap.data() as UserProfileData;
        let updateData: any = {};
        let profileNeedsUpdate = false;
        
        if (linkedWalletAddress && profileData.walletAddress !== linkedWalletAddress) {
          updateData.walletAddress = linkedWalletAddress;
          profileNeedsUpdate = true;
        }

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
            const updatedProfile = { ...profileData, ...updateData };
            setUserProfile(updatedProfile);
            setVsdLiteBalance(updatedProfile.vsdLiteBalance || 0);
            return updatedProfile;
        } else {
            setUserProfile(profileData);
            setVsdLiteBalance(profileData.vsdLiteBalance || 0);
            return profileData;
        }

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
        return newProfile;
      }
    } catch (error) {
        console.error("Error fetching/creating user profile:", error);
        setDbError(true);
        setUserProfile(null);
        setVsdLiteBalance(0);
        toast({ 
            variant: "destructive", 
            title: "Profile Error", 
            description: "Could not load your profile. Please check your Firestore security rules and configuration."
        });
        return null;
    }
  }, [toast]);

  useEffect(() => {
    if (!db) {
      console.error("Critical Error: Firestore DB object is null. Check firebase.ts configuration.");
      setDbError(true);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        await fetchOrCreateUserProfile(currentUser);
        setUser(currentUser);
      } else {
        setUser(null);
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
          toast({ title: "VSD Lite Added!", description: `${amount} VSD Lite credited. New balance: ${(updatedProfileData.vsdLiteBalance || 0).toLocaleString()}.`, action: <CheckCircle className="text-green-500" /> });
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
      throw new Error("Auth service not available.");
    }
    setLoading(true);
    try {
      const customToken = await getFirebaseCustomTokenForWallet(walletAddress, signature);
      
      const userCredential = await signInWithCustomToken(auth, customToken);
      
      // Update the user state immediately after sign-in
      setUser(userCredential.user);

      // Now fetch/create the profile with the linked wallet address
      const newProfile = await fetchOrCreateUserProfile(userCredential.user, walletAddress);

      if (newProfile) {
        toast({ title: "Wallet Linked!", description: `Wallet ${walletAddress.substring(0,6)}...${walletAddress.substring(walletAddress.length-4)} is now associated with your account.`});
      } else {
        throw new Error("Failed to fetch or create user profile after wallet linking.");
      }

    } catch (error) {
      console.error("Error linking wallet:", error);
      toast({ variant: "destructive", title: "Wallet Link Failed", description: (error as Error).message });
      throw error;
    } finally {
        setLoading(false);
    }
  };


  if (dbError) {
    return <MissingConfigError />;
  }

  if (loading) { 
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
