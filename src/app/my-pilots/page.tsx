
"use client";

import { useState, useEffect, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { PilotCard } from '@/components/game/PilotCard';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Pilot, Mecha } from '@/lib/types';
import { User, Info, PlusCircle, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, type Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';

const ensurePilotDataIntegrity = (pilotData: any): Pilot => {
  const pilot = { ...pilotData } as Pilot;
  const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
  };

  return {
    ...pilot,
    avatarUrl: pilot.avatarUrl || null,
    backstory: pilot.backstory || "A skilled operative.",
    pronouns: pilot.pronouns || undefined,
    voiceLines: pilot.voiceLines || undefined,
    boostType: pilot.boostType || 'None',
    boostAmount: pilot.boostAmount || 0,
    assignedMechaId: pilot.assignedMechaId || null,
    lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
    lastPilotedMechaId: pilot.lastPilotedMechaId || null,
    createdAt: toDate(pilot.createdAt),
    updatedAt: toDate(pilot.updatedAt),
  };
};

// Simplified Mecha integrity function for this page's purpose
const ensureMechaDataIntegrity = (mechaData: any): Mecha => ({
  ...mechaData,
  imageUrl: mechaData.imageUrl || null,
});


export default function MyPilotsPage() {
  const [myPilots, setMyPilots] = useState<Pilot[]>([]);
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const isOnline = useNetworkStatus();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadRosterAndMechas = useCallback(async () => {
    if (!isClient || !db || authLoading) {
      if (!authLoading && !user) setIsLoading(false);
      return;
    }
    setIsLoading(true);

    try {
      if (!user) {
        setMyPilots([]);
        setMyMechas([]);
        return;
      }
      
      // Fetch both pilots and mechas in parallel
      const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", user.uid));
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid));
      
      const [pilotSnapshots, mechaSnapshots] = await Promise.all([
          getDocs(pilotsQuery),
          getDocs(mechasQuery),
      ]);

      if (!isOnline && (pilotSnapshots.metadata.fromCache || mechaSnapshots.metadata.fromCache)) {
          console.log("MyPilotsPage: Data served from cache while offline.");
      }

      const fetchedPilots = pilotSnapshots.docs.map(doc => ensurePilotDataIntegrity({ id: doc.id, ...doc.data() }));
      const fetchedMechas = mechaSnapshots.docs.map(doc => ensureMechaDataIntegrity({ id: doc.id, ...doc.data() }));
      
      const sortedPilots = fetchedPilots.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt as string).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt as string).getTime() : 0;
        return dateB - dateA;
      });

      setMyPilots(sortedPilots);
      setMyMechas(fetchedMechas);

    } catch (error) {
      console.error("Error fetching data from Firestore:", error);
      setMyPilots([]);
      setMyMechas([]);
    } finally {
      setIsLoading(false);
    }
  }, [isClient, user, authLoading, isOnline]);

  useEffect(() => {
    loadRosterAndMechas();
  }, [loadRosterAndMechas]);

  const viewPilotDetails = (pilot: Pilot) => {
    setSelectedPilot(pilot);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (isOpen: boolean) => {
      setIsSheetOpen(isOpen);
      if (!isOpen) {
          setSelectedPilot(null);
          // Refresh list when sheet is closed in case of updates
          loadRosterAndMechas(); 
      }
  };

  if (!isClient || authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading your Pilot Roster...</p>
      </div>
    );
  }
  
  if (!user && !authLoading) {
     return (
        <div className="space-y-8">
            <PageTitle
                title="My Pilots Roster"
                subtitle="Manage your roster of skilled pilots. Sign in to see your recruits."
                icon={<User size={36} />}
            />
            <Alert variant="default" className="border-accent/30 bg-accent/10">
                <Info className="h-5 w-5 text-accent" />
                <AlertTitle className="text-accent">Sign In Required</AlertTitle>
                <AlertDescription>
                Please sign in to view and manage your recruited Pilots.
                </AlertDescription>
            </Alert>
        </div>
     )
  }


  return (
    <div className="space-y-8">
      <PageTitle
        title="My Pilots Roster"
        subtitle="Manage your roster of skilled pilots. View their details and generate their unique narrative audio."
        icon={<User size={36} />}
        actions={
            <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/forge">
                    <PlusCircle className="mr-2 h-5 w-5" /> Recruit New Pilot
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
      
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
           <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : myPilots.length === 0 ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Roster Empty</AlertTitle>
          <AlertDescription>
            You haven't recruited any Pilots yet. Visit the <Link href="/forge" className="font-semibold underline hover:text-accent-foreground">Forge</Link> to find your first commander!
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {myPilots.map((pilot) => {
            const assignedMecha = pilot.assignedMechaId ? myMechas.find(m => m.id === pilot.assignedMechaId) : undefined;
            return (
                <PilotCard
                key={pilot.id}
                pilot={pilot}
                assignedMecha={assignedMecha}
                onViewDetails={viewPilotDetails}
                />
            );
        })}
        </div>
      )}

      {selectedPilot && (
        <PilotDetailsSheet
          pilot={selectedPilot}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}
    </div>
  );
}
