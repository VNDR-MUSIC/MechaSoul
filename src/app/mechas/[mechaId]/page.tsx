
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Mecha, Pilot, MechaStats } from '@/lib/types';
import { MechaDetailsPageLayout } from '@/components/game/MechaDetailsPageLayout';
import { PageTitle } from '@/components/game/PageTitle';
import { Bot, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext'; 
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';


const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';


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

const ensureMechaDataIntegrity = (mechaData: any, pilot?: Pilot | null): Mecha => {
  const mecha = { ...mechaData } as Mecha;
  const resolvedPilot = pilot ? ensurePilotDataIntegrity(pilot) : null;
  
  const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
  };

  return {
    ...mecha,
    pilot: resolvedPilot,
    pilotId: resolvedPilot ? resolvedPilot.id : mecha.pilotId || null,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    voiceLines: mecha.voiceLines || undefined,
    stats: mecha.stats || defaultStats,
    createdAt: toDate(mecha.createdAt),
    updatedAt: toDate(mecha.updatedAt),
  };
};

export default function MechaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const mechaId = params.mechaId as string;
  const { user } = useAuth();
  const isOnline = useNetworkStatus();

  const [mecha, setMecha] = useState<Mecha | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadMecha = useCallback(async (id: string) => {
     if (!isClient || !id || !db) return;
      setIsLoading(true);
      setError(null);

      if (!isOnline) {
          setError("You are offline. Data cannot be loaded.");
          setIsLoading(false);
          return;
      }

      try {
        const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, id);
        const mechaDocSnap = await getDoc(mechaDocRef);

        if (mechaDocSnap.exists()) {
          const mechaData = mechaDocSnap.data();
          let pilot: Pilot | null = null;
          if (mechaData.pilotId) {
            const pilotDocRef = doc(db, PILOT_COLLECTION_NAME, mechaData.pilotId);
            const pilotDocSnap = await getDoc(pilotDocRef);
            if (pilotDocSnap.exists()) {
              pilot = { id: pilotDocSnap.id, ...pilotDocSnap.data() } as Pilot;
            }
          }
          const finalMecha = ensureMechaDataIntegrity({ id: mechaDocSnap.id, ...mechaData }, pilot);
          setMecha(finalMecha);
        } else {
          setError(`Mecha with Serial # "${id}" could not be found.`);
          setMecha(null);
        }
      } catch (error: any) {
        console.error("Error fetching Mecha from Firestore:", error);
        if (error.code === 'unavailable') {
             setError("Cannot connect to the database. Please check your network connection.");
        } else {
             setError("An error occurred while fetching Mecha details.");
        }
        setMecha(null);
      } finally {
        setIsLoading(false);
      }
  }, [isClient, isOnline]); 

  useEffect(() => {
    if(mechaId) {
        loadMecha(mechaId);
    }
  }, [mechaId, loadMecha]);
  

  if (!isClient || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Mecha Details...</p>
      </div>
    );
  }

  if (error || !mecha) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center">
        <PageTitle title="Error Loading Mecha" icon={<AlertTriangle size={36} className="text-destructive" />} />
         <Alert variant="destructive" className="max-w-md">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Load Failed</AlertTitle>
            <AlertDescription>
                {error || `The Mecha with Serial # "${mechaId}" could not be found.`}
            </AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/my-mechas')} className="mt-6">
          Go to My Mechas
        </Button>
      </div>
    );
  }

  return (
    <MechaDetailsPageLayout 
        mecha={mecha} 
        onUpdate={(updatedMecha) => setMecha(updatedMecha)} 
    />
  );
}
