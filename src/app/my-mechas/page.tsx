
"use client";

import { useState, useEffect, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha, Pilot, MechaStats } from '@/lib/types';
import { Bot, Info, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const ALL_MECHAS_STORAGE_KEY = 'mechasoul_allMechas';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots';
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
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    pilot: resolvedPilot,
    pilotId: resolvedPilot ? resolvedPilot.id : null,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    stats: mecha.stats || defaultStats,
  };
};

const getAllUserPilotsFromStorage = (): Pilot[] => {
  if (typeof window === 'undefined') return [];
  const storedAllPilotsRaw = localStorage.getItem(ALL_PILOTS_STORAGE_KEY);
  if (storedAllPilotsRaw) {
    try {
      const pilots = JSON.parse(storedAllPilotsRaw) as Pilot[];
      return pilots.map(ensurePilotDataIntegrity);
    } catch (e) { console.error("Error parsing allPilots from localStorage", e); }
  }
  // Fallback for older data
  const lastForgedPilotRaw = localStorage.getItem('lastForgedPilot');
  if (lastForgedPilotRaw) {
    try {
      const pilot = JSON.parse(lastForgedPilotRaw) as Pilot;
      return [ensurePilotDataIntegrity(pilot)];
    } catch (e) { console.error("Error parsing lastForgedPilot (fallback)", e); }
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
   // Fallback for users who might have data under old keys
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


export default function MyMechasPage() {
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadMechas = useCallback(() => {
    if (isClient) {
      const allPilots = getAllUserPilotsFromStorage();
      const allMechas = getAllUserMechasFromStorage(allPilots);
      setMyMechas(allMechas.sort((a, b) => b.marketValue - a.marketValue));
    }
  }, [isClient]);

  useEffect(() => {
    loadMechas();
  }, [loadMechas]);


  const viewMechaDetails = (mecha: Mecha) => {
    const allPilots = getAllUserPilotsFromStorage();
    const mechaWithIntegrity = ensureMechaDataIntegrity(mecha, allPilots);
    setSelectedMecha(mechaWithIntegrity);
    setIsSheetOpen(true);
  };

  const handleSheetClose = (updatedMechaFromSheet?: Mecha) => {
    setIsSheetOpen(false);
    setSelectedMecha(null);
    // Reload all mechas to reflect any changes (like pilot assignment that affects other mechas/pilots)
    loadMechas();
  };


  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-64">
        <Bot className="h-12 w-12 animate-pulse text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading your Hangar...</p>
      </div>
    );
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
                 // If opening, ensure the selectedMecha is fresh from storage
                const allPilots = getAllUserPilotsFromStorage();
                const allMechasCurrent = getAllUserMechasFromStorage(allPilots);
                const freshSelected = allMechasCurrent.find(m => m.id === selectedMecha.id);
                setSelectedMecha(freshSelected ? ensureMechaDataIntegrity(freshSelected, allPilots) : null);
            }
          }}
        />
      )}
    </div>
  );
}
