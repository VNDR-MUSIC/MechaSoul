
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback, Dispatch, SetStateAction } from 'react';
import { onAuthStateChanged, type User, updateProfile as updateFirebaseProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { Loader2, AlertTriangle, CheckCircle } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, increment, FieldValue } from 'firebase/firestore';
import type { UserProfileData, GameConfig } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { PageTitle } from '@/components/game/PageTitle';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const GAME_CONFIG_COLLECTION = 'mechasoulv1p_db_game_config';
const DEFAULT_VSD_LITE_BALANCE = 50;

// --- DEVELOPMENT ONLY: Set this to true to bypass login and simulate a user ---
const SIMULATE_LOGIN = false;
// --------------------------------------------------------------------------

interface AuthContextType {
  user: User | null;
  loading: boolean;
  userProfile: UserProfileData | null;
  vsdLiteBalance: number;
  gameConfig: GameConfig | null;
  showConfetti: number;
  setShowConfetti: Dispatch<SetStateAction<number>>;
  fetchUserProfile: (currentUser: User) => Promise<void>;
  addVsdLite: (amount: number, silent?: boolean) => Promise<void>;
  spendVsdLite: (amount: number) => Promise<boolean>;
  linkWallet: (walletAddress: string, signature: string) => Promise<void>;
  updateUserProfileImage: (imageUrl: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SuspendedAccountError = ({ email }: { email: string | null }) => (
    <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
      <PageTitle 
        title="Account Suspended"
        icon={<AlertTriangle size={36} className="text-destructive" />}
      />
      <div className="bg-card/80 backdrop-blur-md p-6 rounded-lg border border-destructive/50 space-y-4">
        <p className="text-lg text-foreground">
          Access to this account ({email}) has been suspended by an administrator.
        </p>
        <p className="text-muted-foreground">
          If you believe this is a mistake, please contact support.
        </p>
      </div>
    </div>
);

const MissingConfigError = () => (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <PageTitle 
        title="Firebase Connection Error" 
        subtitle="The application could not connect to the database."
        icon={<AlertTriangle size={36} className="text-destructive" />}
      />
      <div className="bg-card/80 backdrop-blur-md p-6 rounded-lg border border-destructive/50 space-y-4">
        <p className="text-lg text-foreground">
          This is a configuration issue, not a bug in the code. Please check the following:
        </p>
        <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">Check Your Environment Variables:</strong> Ensure you have a `.env` file in the root of your project and that it is correctly populated with all the `NEXT_PUBLIC_FIREBASE_*` values from your Firebase project settings.
          </li>
          <li>
            <strong className="text-foreground">Create Firestore Database:</strong> Make sure you have created a Firestore database within your Firebase project console.
            <ul className="list-disc list-inside pl-6 mt-2 text-sm">
                <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">Firebase Console</a>.</li>
                <li>Select your project (`{process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'your-project-id'}`).</li>
                <li>Go to the "Firestore Database" section.</li>
                <li>Click "Create database" and follow the setup steps (starting in "Production mode" is recommended).</li>
            </ul>
          </li>
           <li>
            <strong className="text-foreground">Run Firebase Emulators:</strong> If you are developing locally, ensure the Firebase emulators are running. You can start them by running `firebase emulators:start` in your terminal.
          </li>
        </ol>
        <p className="text-sm text-foreground/80">
          After you've confirmed these steps, please restart the development server.
        </p>
      </div>
    </div>
);


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileData | null>(null);
  const [vsdLiteBalance, setVsdLiteBalance] = useState<number>(0);
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState(false);
  const [isSuspended, setIsSuspended] = useState(false);
  const [showConfetti, setShowConfetti] = useState(0);
  const { toast } = useToast();

  const fetchGameConfig = useCallback(async () => {
    if (!db) {
        console.error("Cannot fetch game config, DB not available.");
        return;
    }
    try {
        const configDocRef = doc(db, GAME_CONFIG_COLLECTION, 'main');
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            setGameConfig(docSnap.data() as GameConfig);
        } else {
            console.warn("Game config document not found. Using default values.");
            setGameConfig({ isBountyEnabled: false, bountyCost: 10, bountyWinChance: 0.1, bountyVsdWinChance: 0.7, promoMessage: '', isPromoActive: false });
        }
    } catch(e) {
        console.error("Failed to fetch game config:", e);
    }
  }, []);

  const fetchUserProfile = useCallback(async (currentUser: User) => {
    if (!db) {
        setDbError(true);
        return;
    }
    const profileDocRef = doc(db, USER_PROFILES_COLLECTION, currentUser.uid);
    try {
      const docSnap = await getDoc(profileDocRef);
      if (docSnap.exists()) {
        const profileData = docSnap.data() as UserProfileData;
        
        if (profileData.status === 'suspended') {
          setIsSuspended(true);
          setUserProfile(profileData);
          setVsdLiteBalance(0); // Show 0 balance for suspended users
          auth.signOut(); // Log them out on the client side
          return;
        }
        setIsSuspended(false);
        
        // Sync profile info on login, in case the user changed their Google display name/photo
        if (currentUser.providerData[0]?.providerId === 'google.com' && (profileData.displayName !== currentUser.displayName || profileData.photoURL !== currentUser.photoURL)) {
            await updateDoc(profileDocRef, {
                displayName: currentUser.displayName,
                photoURL: currentUser.photoURL,
                updatedAt: serverTimestamp(),
            });
             const updatedProfileData = {...profileData, displayName: currentUser.displayName, photoURL: currentUser.photoURL || null };
             setUserProfile(updatedProfileData);
             setVsdLiteBalance(updatedProfileData.vsdLiteBalance || 0);
        } else {
            setUserProfile(profileData);
            setVsdLiteBalance(profileData.vsdLiteBalance || 0);
        }
      } else {
        const displayName = currentUser.displayName || (currentUser.email ? currentUser.email.split('@')[0] : `Pilot-${currentUser.uid.slice(0,6)}`);
        const newProfile: UserProfileData = {
          uid: currentUser.uid,
          displayName: displayName,
          email: currentUser.email,
          photoURL: currentUser.photoURL,
          walletAddress: null,
          vsdLiteBalance: DEFAULT_VSD_LITE_BALANCE,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          status: 'active',
        };
        await setDoc(profileDocRef, newProfile);
        setUserProfile(newProfile);
        setIsSuspended(false);
        setVsdLiteBalance(newProfile.vsdLiteBalance);
        toast({ title: "Welcome!", description: `Your account has been created with ${DEFAULT_VSD_LITE_BALANCE} VSD Lite.` });
      }
    } catch (error: any) {
        console.error("Error fetching/creating user profile:", error);
        // The "unavailable" code is a strong indicator of a config problem.
        if (error.code === 'unavailable' || error.code === 'failed-precondition') {
          setDbError(true); 
        }
        setUserProfile(null);
        setVsdLiteBalance(0);
        toast({ 
            variant: "destructive", 
            title: "Profile Error", 
            description: "Could not load your profile. Please check your Firestore security rules and configuration."
        });
    }
  }, [toast]);

  const simulateLogin = useCallback(() => {
    console.warn("--- SIMULATING LOGIN --- This should only be enabled for development.");

    // A valid-looking but expired JWT. The backend will fail signature validation but can still decode it to get the email.
    const mockJwt = "eyJhbGciOiJSUzI1NiIsImtpZCI6ImYxZTQ5YjgwZTU0M2U5MTI0ODJkM2I5YmU1NTQxNTgzMWMyYjkyY2IiLCJ0eXAiOiJKV1QifQ.eyJpc3MiOiJodHRwczovL3NlY3VyZXRva2VuLmdvb2dsZS5jb20vbWVjaGFzb3VsLWZvcmdlIiwiYXVkIjoibWVjaGFzb3VsLWZvcmdlIiwic3ViIjoiZGV2LXVzZXItMDAxIiwiYXV0aF90aW1lIjoxNzE2NDAxMjk4LCJleHAiOjE3MTY0MDQ4OTgsImlhdCI6MTcxNjQwMTI5OCwidWlkIjoiZGV2LXVzZXItMDAxIiwiZW1haWwiOiJkZXZAbWVjaGFzb3VsLmlvIiwiZW1haWxfdmVyaWZpZWQiOnRydWV9.mockSignature";

    const mockUser = {
        uid: 'dev-user-001',
        email: 'dev@mechasoul.io',
        displayName: 'Dev Pilot',
        photoURL: 'https://i.pravatar.cc/150?u=dev-user-001',
        emailVerified: true,
        isAnonymous: false,
        metadata: {},
        providerData: [],
        providerId: 'password',
        delete: async () => {},
        getIdToken: async () => mockJwt, // Use the mock JWT
        getIdTokenResult: async () => ({ token: mockJwt } as any),
        reload: async () => {},
        toJSON: () => ({}),
        getPhoneNumber: () => null,
        reauthenticateWithCredential: async () => ({} as any),
        reauthenticateWithPopup: async () => ({} as any),
        reauthenticateWithRedirect: async () => ({} as any),
        linkWithCredential: async () => ({} as any),
        linkWithPopup: async () => ({} as any),
        linkWithRedirect: async () => ({} as any),
        unlink: async () => ({} as any),
        updateEmail: async () => {},
        updatePassword: async () => {},
        updatePhoneNumber: async () => {},
        updateProfile: async () => {},
        verifyBeforeUpdateEmail: async () => ({} as any),
    } as User;

    const mockUserProfile: UserProfileData = {
        uid: mockUser.uid,
        displayName: mockUser.displayName,
        email: mockUser.email,
        photoURL: mockUser.photoURL,
        vsdLiteBalance: 9999,
        walletAddress: '0x1234...dEaD',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'active',
    };
    
    setUser(mockUser);
    setUserProfile(mockUserProfile);
    setVsdLiteBalance(mockUserProfile.vsdLiteBalance);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchGameConfig();

    if (SIMULATE_LOGIN) {
      simulateLogin();
      return;
    }

    if (!db) {
      if (process.env.NEXT_PUBLIC_USE_EMULATORS === 'true') {
        console.error("Critical Error: Firestore DB object is null, but app is configured to use emulators. Ensure emulators are running and firebase.ts is correct.");
      } else {
        console.error("Critical Error: Firestore DB object is null. Check Firebase project configuration in your .env file.");
      }
      setDbError(true);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      setIsSuspended(false); // Reset suspended state on auth change
      if (currentUser) {
        setUser(currentUser);
        await fetchUserProfile(currentUser);
      } else {
        setUser(null);
        setUserProfile(null);
        setVsdLiteBalance(0);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [fetchUserProfile, fetchGameConfig, simulateLogin]);

  const addVsdLite = async (amount: number, silent: boolean = false) => {
    if (!user || !db || amount <= 0) return;
    
    // In simulated mode, just update state
    if(SIMULATE_LOGIN) {
        setVsdLiteBalance(prev => prev + amount);
        if (!silent) {
            toast({ title: "VSD Lite Added (Simulated)!", description: `${amount.toLocaleString()} VSD Lite credited.`});
        }
        return;
    }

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
          if (!silent) {
            toast({ title: "VSD Lite Added!", description: `${amount.toLocaleString()} VSD Lite credited. New balance: ${(updatedProfileData.vsdLiteBalance || 0).toLocaleString()}.`, action: <CheckCircle className="text-green-500" /> });
          }
      }
    } catch (error) {
       console.error("Error adding VSD Lite:", error);
       if (!silent) {
        toast({ variant: "destructive", title: "Balance Update Failed", description: "Could not add VSD Lite." });
       }
    }
  };

  const spendVsdLite = async (amount: number): Promise<boolean> => {
    if (!user || !db || amount <= 0) return false;
    if (vsdLiteBalance < amount) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${amount} VSD Lite for this action.` });
      return false;
    }
    
    // In simulated mode, just update state
     if(SIMULATE_LOGIN) {
        setVsdLiteBalance(prev => prev - amount);
        return true;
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
    if (!user || !db) {
      toast({ variant: "destructive", title: "Service Error", description: "Authentication or database service not available."});
      throw new Error("User not signed in or DB not available.");
    }
    setLoading(true);
    try {
      const profileDocRef = doc(db, USER_PROFILES_COLLECTION, user.uid);
      await updateDoc(profileDocRef, {
        walletAddress: walletAddress,
        updatedAt: serverTimestamp()
      });
      
      const updatedDocSnap = await getDoc(profileDocRef);
      if(updatedDocSnap.exists()) {
        const updatedProfile = updatedDocSnap.data() as UserProfileData;
        setUserProfile(updatedProfile);
        toast({ title: "Wallet Linked!", description: `Wallet ${walletAddress.substring(0,6)}...${walletAddress.substring(walletAddress.length-4)} is now associated with your account.`});
      }

    } catch (error) {
      console.error("Error linking wallet:", error);
      toast({ variant: "destructive", title: "Wallet Link Failed", description: (error as Error).message });
      throw error;
    } finally {
        setLoading(false);
    }
  };

  const updateUserProfileImage = async (imageUrl: string) => {
    if (!user || !db) {
      throw new Error("You must be logged in to update your profile image.");
    }
    
    // In simulated mode, just update state
    if (SIMULATE_LOGIN) {
      setUser(prev => prev ? ({ ...prev, photoURL: imageUrl } as User) : null);
      setUserProfile(prev => prev ? ({ ...prev, photoURL: imageUrl }) : null);
      toast({ title: 'Avatar Updated (Simulated)!', description: 'Your profile image has been changed.' });
      return;
    }
    
    setLoading(true);
    try {
      // Update Firebase Auth user profile
      await updateFirebaseProfile(user, { photoURL: imageUrl });
      
      // Update Firestore user profile document
      const profileDocRef = doc(db, USER_PROFILES_COLLECTION, user.uid);
      await updateDoc(profileDocRef, {
        photoURL: imageUrl,
        updatedAt: serverTimestamp(),
      });

      // Optimistically update local state for immediate UI feedback
      setUser(prevUser => prevUser ? { ...prevUser, photoURL: imageUrl } as User : null);
      setUserProfile(prevProfile => prevProfile ? { ...prevProfile, photoURL: imageUrl } : null);

    } catch (error) {
      console.error("Error updating profile image:", error);
      throw new Error("Failed to update profile image. Please ensure the URL is valid.");
    } finally {
      setLoading(false);
    }
  };


  if (dbError) {
    return <MissingConfigError />;
  }

  if (loading && !SIMULATE_LOGIN) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-foreground">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-xl">Initializing Authentication...</p>
      </div>
    );
  }

  if (isSuspended) {
      return <SuspendedAccountError email={userProfile?.email || 'N/A'} />;
  }

  return (
    <AuthContext.Provider value={{ user, loading, userProfile, vsdLiteBalance, gameConfig, showConfetti, setShowConfetti, fetchUserProfile, addVsdLite, spendVsdLite, linkWallet, updateUserProfileImage }}>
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
