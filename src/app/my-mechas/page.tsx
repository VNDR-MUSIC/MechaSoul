
"use client";

import { useState, useEffect, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha, Pilot, MechaStats } from '@/lib/types';
import { Bot, Info, PlusCircle, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, Timestamp as FirestoreTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots'; // For resolving pilot data

// Helper to convert Firestore Timestamp to JS Date if needed, or handle server Timestamps
const convertTimestamp = (timestamp: any): Date | null => {
  if (!timestamp) return null;
  if (timestamp.toDate) return timestamp.toDate(); // Firestore Timestamp object
  if (typeof timestamp === 'string') return new Date(timestamp); // ISO string
  if (typeof timestamp === 'number') return new Date(timestamp); // Unix timestamp
  return null;
};

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const defaultStats: MechaStats = { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 };

const ensurePilotDataIntegrity = (pilot: Pilot): Pilot => ({
  ...pilot,
  boostType: pilot.boostType || 'None',
  boostAmount: pilot.boostAmount || 0,
  assignedMechaId: pilot.assignedMechaId || null,
  lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
  lastPilotedMechaId: pilot.lastPilotedMechaId || null,
});

const ensureMechaDataIntegrity = (mechaData: any, allPilots: Pilot[]): Mecha => {
  const mecha = { ...mechaData } as Mecha; // Cast to Mecha
  
  let resolvedPilot: Pilot | null = null;
  if (mecha.pilotId) {
    const foundPilot = allPilots.find(p => p.id === mecha.pilotId);
    if (foundPilot) {
      resolvedPilot = ensurePilotDataIntegrity(foundPilot);
    }
  }
  // Firestore might store createdAt/updatedAt as Timestamp objects.
  // Convert them to string ISO for client-side consistency if needed, or handle as Date.
  // For now, we assume they are compatible or handled by Firestore SDK.

  return {
    ...mecha,
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    pilot: resolvedPilot,
    pilotId: resolvedPilot ? resolvedPilot.id : null,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    stats: mecha.stats || defaultStats,
    createdAt: mecha.createdAt, // Keep as is from Firestore
    updatedAt: mecha.updatedAt, // Keep as is from Firestore
  };
};

const getAllUserPilotsFromFirestore = async (userId?: string | null): Promise<Pilot[]> => {
  if (!db) return [];
  try {
    // If userId is provided, filter by it. Otherwise, fetch all.
    // For "My Mechas", we'll eventually want to filter by userId.
    const pilotsQuery = userId 
      ? query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", userId))
      : query(collection(db, PILOT_COLLECTION_NAME));
      
    const querySnapshot = await getDocs(pilotsQuery);
    return querySnapshot.docs.map(doc => ensurePilotDataIntegrity({ id: doc.id, ...doc.data() } as Pilot));
  } catch (error) {
    console.error("Error fetching pilots from Firestore:", error);
    return [];
  }
};

export default function MyMechasPage() {
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const isOnline = useNetworkStatus();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadMechas = useCallback(async () => {
    // With Firestore persistence enabled, this function will work even when offline.
    // getDocs will automatically retrieve data from the local cache.
    if (!isClient || !db || authLoading) return;
    setIsLoading(true);

    try {
      const allPilots = await getAllUserPilotsFromFirestore(user?.uid); 
      
      const mechasQuery = user 
        ? query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid), orderBy("createdAt", "desc"))
        : query(collection(db, MECHA_COLLECTION_NAME), orderBy("createdAt", "desc")); 
        
      // When offline, getDocs will serve from the cache. The 'source' property on the snapshot
      // can be checked ('default', 'cache', 'server') if you need to know where the data came from.
      const querySnapshot = await getDocs(mechasQuery);
      if (!isOnline && querySnapshot.metadata.fromCache) {
          console.log("MyMechasPage: Data served from cache while offline.");
      }

      const fetchedMechas = querySnapshot.docs.map(doc => ensureMechaDataIntegrity({ id: doc.id, ...doc.data() }, allPilots));
      
      setMyMechas(fetchedMechas.sort((a, b) => (b.marketValue || 0) - (a.marketValue || 0)));
    } catch (error) {
      console.error("Error fetching Mechas from Firestore:", error);
      // The "client is offline" error is now handled by the UI based on the useNetworkStatus hook.
      // Other errors will still be logged here.
      setMyMechas([]);
    } finally {
      setIsLoading(false);
    }
  }, [isClient, user, authLoading, isOnline]);

  useEffect(() => {
    loadMechas();
  }, [loadMechas]);

  const viewMechaDetails = async (mecha: Mecha) => {
    const allPilots = await getAllUserPilotsFromFirestore(user?.uid);
    const mechaWithIntegrity = ensureMechaDataIntegrity(mecha, allPilots);
    setSelectedMecha(mechaWithIntegrity);
    setIsSheetOpen(true);
  };

  const handleSheetClose = (updatedMechaFromSheet?: Mecha) => {
    setIsSheetOpen(false);
    setSelectedMecha(null);
    loadMechas(); // Refresh list from Firestore in case of updates
  };

  if (!isClient || authLoading || isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading your Hangar...</p>
      </div>
    );
  }
  
  if (!user && !authLoading) {
     return (
        <div className="space-y-8">
            <PageTitle
                title="My Mechas Hangar"
                subtitle="Manage your collection of powerful Mecha Soul Bots. Sign in to see your Mechas."
                icon={<Bot size={36} />}
            />
            <Alert variant="default" className="border-accent/30 bg-accent/10">
                <Info className="h-5 w-5 text-accent" />
                <AlertTitle className="text-accent">Sign In Required</AlertTitle>
                <AlertDescription>
                Please sign in to view and manage your Mechas. Your creations are saved to your account.
                </AlertDescription>
            </Alert>
        </div>
     )
  }


  return (
    <div className="space-y-8">
      <PageTitle
        title="My Mechas Hangar"
        subtitle="Manage your collection of powerful Mecha Soul Bots. View details, assign pilots, and prepare for battle."
        icon={<Bot size={36} />}
        actions={
            <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/forge">
                    <PlusCircle className="mr-2 h-5 w-5" /> Forge New Mecha
                </Link>
            </Button>
        }
      />
      
      {!isOnline && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>You are currently offline</AlertTitle>
          <AlertDescription>
            The data shown might be outdated. Changes will sync automatically when you reconnect.
          </AlertDescription>
        </Alert>
      )}

      {myMechas.length === 0 ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Hangar Empty</AlertTitle>
          <AlertDescription>
            You don't have any Mechas yet. Visit the <Link href="/forge" className="font-semibold underline hover:text-accent-foreground">Mecha Forge</Link> to create your first bot!
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {myMechas.map((mecha) => (
            <MechaCard
              key={mecha.id}
              mecha={mecha}
              onViewDetails={viewMechaDetails}
            />
          ))}
        </div>
      )}

      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={(open, updatedMechaFromSheet) => {
            if (!open) {
              handleSheetClose(updatedMechaFromSheet);
            } else {
                setIsSheetOpen(open);
                // Re-fetch selected mecha from Firestore to ensure data is fresh when sheet opens
                if (selectedMecha?.id && db) {
                    const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, selectedMecha.id);
                    getDoc(mechaDocRef).then(async (docSnap) => {
                        if (docSnap.exists()) {
                            const allPilots = await getAllUserPilotsFromFirestore(user?.uid);
                            setSelectedMecha(ensureMechaDataIntegrity({ id: docSnap.id, ...docSnap.data() }, allPilots));
                        }
                    });
                }
            }
          }}
        />
      )}
    </div>
  );
}
