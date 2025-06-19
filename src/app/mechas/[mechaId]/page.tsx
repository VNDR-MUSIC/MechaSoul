
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Mecha, Pilot, MechaStats } from '@/lib/types';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PageTitle } from '@/components/game/PageTitle';
import { Bot, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ALL_MECHAS_STORAGE_KEY = 'mechasoul_allMechas';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots'; // Added for pilot resolution
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha';
const RECENTLY_FORGED_MECHAS_KEY = 'recentlyForgedMechas';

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


const ensureMechaDataIntegrity = (mecha: Mecha, allPilots: Pilot[]): Mecha => {
  let resolvedPilot: Pilot | null = null;
  if (mecha.pilotId) {
    const foundPilot = allPilots.find(p => p.id === mecha.pilotId);
    if (foundPilot) {
      resolvedPilot = ensurePilotDataIntegrity(foundPilot);
    }
  } else if (mecha.pilot) { // Fallback for older data structure
     resolvedPilot = ensurePilotDataIntegrity(mecha.pilot);
  }
  return {
    ...mecha,
    pilot: resolvedPilot,
    pilotId: resolvedPilot ? resolvedPilot.id : null,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    voiceLines: mecha.voiceLines || undefined,
    stats: mecha.stats || defaultStats,
  };
};

const getAllUserPilotsFromStorage = (): Pilot[] => {
  if (typeof window === 'undefined') return [];
  const storedAllPilotsRaw = localStorage.getItem(ALL_PILOTS_STORAGE_KEY);
  if (storedAllPilotsRaw) {
    try {
      return (JSON.parse(storedAllPilotsRaw) as Pilot[]).map(ensurePilotDataIntegrity);
    } catch (e) { console.error("Error parsing allPilots from localStorage", e); }
  }
  return [];
};

const getAllUserMechasFromStorage = (allPilots: Pilot[]): Mecha[] => {
  if (typeof window === 'undefined') return [];
  const storedAllMechasRaw = localStorage.getItem(ALL_MECHAS_STORAGE_KEY);
  if (storedAllMechasRaw) {
    try {
      const mechas = JSON.parse(storedAllMechasRaw) as Mecha[];
      return mechas.map(m => ensureMechaDataIntegrity(m, allPilots));
    } catch (e) {
      console.error("Error parsing allMechas from localStorage", e);
    }
  }
  const allUserMechasMap = new Map<string, Mecha>();
  const storedLastForgedMechaRaw = localStorage.getItem(LAST_FORGED_MECHA_KEY);
  if (storedLastForgedMechaRaw) {
    try {
      const forged = JSON.parse(storedLastForgedMechaRaw) as Mecha;
      allUserMechasMap.set(forged.id, ensureMechaDataIntegrity(forged, allPilots));
    } catch (e) { console.error("Error parsing lastForgedMecha (fallback)", e); }
  }
  const recentlyForgedRaw = localStorage.getItem(RECENTLY_FORGED_MECHAS_KEY);
  if (recentlyForgedRaw) {
    try {
      const recentlyForgedList = JSON.parse(recentlyForgedRaw) as Mecha[];
      recentlyForgedList.forEach(mecha => {
        allUserMechasMap.set(mecha.id, ensureMechaDataIntegrity(mecha, allPilots));
      });
    } catch (e) { console.error("Error parsing recently forged mechas (fallback)", e); }
  }
  return Array.from(allUserMechasMap.values());
};


export default function MechaDetailPage() {
  const router = useRouter();
  const params = useParams();
  const mechaId = params.mechaId as string;

  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadMecha = useCallback(() => {
     if (!isClient || !mechaId) return;
      setIsLoading(true);
      const allPilots = getAllUserPilotsFromStorage();
      const allUserMechas = getAllUserMechasFromStorage(allPilots);
      const foundMecha = allUserMechas.find(m => m.id === mechaId) || null;

      if (foundMecha) {
        setSelectedMecha(ensureMechaDataIntegrity(foundMecha, allPilots));
        setIsSheetOpen(true);
      } else {
        setSelectedMecha(null);
      }
      setIsLoading(false);
  }, [isClient, mechaId]);

  useEffect(() => {
    loadMecha();
  }, [loadMecha]);

  const handleSheetOpenChange = (open: boolean, updatedMecha?: Mecha) => {
    setIsSheetOpen(open);
    if (!open) {
      router.push('/my-mechas');
    } else if (updatedMecha) {
        const allPilots = getAllUserPilotsFromStorage();
        setSelectedMecha(ensureMechaDataIntegrity(updatedMecha, allPilots));
    }
  };

  if (!isClient || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Mecha Details...</p>
      </div>
    );
  }

  if (!selectedMecha) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] text-center">
        <PageTitle title="Mecha Not Found" icon={<AlertTriangle size={36} className="text-destructive" />} />
        <p className="text-muted-foreground">The Mecha with Serial # "{mechaId}" could not be found in your records.</p>
        <Button onClick={() => router.push('/my-mechas')} className="mt-6">
          Go to My Mechas
        </Button>
      </div>
    );
  }

  return (
    <div>
      <PageTitle
        title={selectedMecha.name}
        subtitle={`Details for ${selectedMecha.coreClass} class Mecha (Serial #: ${selectedMecha.id})`}
        icon={<Bot size={36} />}
      />
      <MechaDetailsSheet
        mecha={selectedMecha}
        isOpen={isSheetOpen}
        onOpenChange={handleSheetOpenChange}
      />
      {isSheetOpen && (
        <div className="mt-8 text-center text-muted-foreground/70 italic">
          <p>Viewing details for {selectedMecha.name}. Close the side panel to return to "My Mechas".</p>
        </div>
      )}
    </div>
  );
}
