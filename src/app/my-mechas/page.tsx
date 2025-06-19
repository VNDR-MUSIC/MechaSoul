
"use client";

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha } from '@/lib/types';
import { Bot, Info, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const ALL_MECHAS_STORAGE_KEY = 'mechasoul_allMechas';
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha'; // Still used for quick access if needed
const RECENTLY_FORGED_MECHAS_KEY = 'recentlyForgedMechas'; // For gallery on forge page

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

const processMechaForDisplay = (mecha: Mecha): Mecha => {
  return {
    ...mecha,
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    pilot: mecha.pilot || undefined,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
  };
};

const getAllUserMechasFromStorage = (): Mecha[] => {
  if (typeof window === 'undefined') return [];
  const storedAllMechasRaw = localStorage.getItem(ALL_MECHAS_STORAGE_KEY);
  if (storedAllMechasRaw) {
    try {
      const mechas = JSON.parse(storedAllMechasRaw) as Mecha[];
      return mechas.map(processMechaForDisplay);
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
      allUserMechasMap.set(forged.id, processMechaForDisplay(forged));
    } catch (e) { console.error("Error parsing lastForgedMecha (fallback)", e); }
  }
  const recentlyForgedRaw = localStorage.getItem(RECENTLY_FORGED_MECHAS_KEY);
  if (recentlyForgedRaw) {
    try {
      const recentlyForgedList = JSON.parse(recentlyForgedRaw) as Mecha[];
      recentlyForgedList.forEach(mecha => {
        allUserMechasMap.set(mecha.id, processMechaForDisplay(mecha));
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

  useEffect(() => {
    if (isClient) {
      const allMechas = getAllUserMechasFromStorage();
      setMyMechas(allMechas.sort((a, b) => b.marketValue - a.marketValue));
    }
  }, [isClient]);


  const viewMechaDetails = (mecha: Mecha) => {
    const mechaWithInitializedData = processMechaForDisplay(mecha);
    setSelectedMecha(mechaWithInitializedData);
    setIsSheetOpen(true);
  };

  const handleSheetClose = (updatedMechaFromSheet?: Mecha) => {
    setIsSheetOpen(false);
    if (updatedMechaFromSheet) {
      const fullyUpdatedMecha = processMechaForDisplay(updatedMechaFromSheet);

      setMyMechas(prevMechas =>
        prevMechas.map(m =>
          m.id === fullyUpdatedMecha.id ? fullyUpdatedMecha : m
        ).sort((a,b) => b.marketValue - a.marketValue)
      );

      // Update localStorage for allMechas
      if (typeof window !== 'undefined') {
        const allMechas = getAllUserMechasFromStorage(); // Get current full list
        const index = allMechas.findIndex(m => m.id === fullyUpdatedMecha.id);
        if (index !== -1) {
          allMechas[index] = fullyUpdatedMecha;
          localStorage.setItem(ALL_MECHAS_STORAGE_KEY, JSON.stringify(allMechas));
        } else {
          // This case should ideally not happen if loaded correctly, but as a fallback:
          localStorage.setItem(ALL_MECHAS_STORAGE_KEY, JSON.stringify([...allMechas, fullyUpdatedMecha]));
        }

        // Update lastForgedMecha if it's the one being updated
        const lastForgedMechaRaw = localStorage.getItem(LAST_FORGED_MECHA_KEY);
        if (lastForgedMechaRaw) {
            try {
                const lastForged = JSON.parse(lastForgedMechaRaw) as Mecha;
                if (lastForged.id === fullyUpdatedMecha.id) {
                    localStorage.setItem(LAST_FORGED_MECHA_KEY, JSON.stringify(fullyUpdatedMecha));
                }
            } catch(e) { console.error(e); }
        }
        // Update in recentlyForgedMechas as well
        const recentlyForgedRaw = localStorage.getItem(RECENTLY_FORGED_MECHAS_KEY);
        if (recentlyForgedRaw) {
            try {
                let recentlyForgedList: Mecha[] = JSON.parse(recentlyForgedRaw);
                const recentIndex = recentlyForgedList.findIndex(m => m.id === fullyUpdatedMecha.id);
                if (recentIndex !== -1) {
                    recentlyForgedList[recentIndex] = fullyUpdatedMecha;
                    localStorage.setItem(RECENTLY_FORGED_MECHAS_KEY, JSON.stringify(recentlyForgedList));
                }
            } catch(e) { console.error(e); }
        }
      }
    }
    setSelectedMecha(null);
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
        subtitle="Manage your collection of powerful Mecha Soul Bots. View details, manage NFTs, and prepare for battle."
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
          onOpenChange={(open) => {
            if (!open) {
                // Refresh selectedMecha from the potentially updated master list before closing
                const allMechas = getAllUserMechasFromStorage();
                const potentiallyUpdatedMecha = allMechas.find(m => m.id === selectedMecha.id) || selectedMecha;
                handleSheetClose(potentiallyUpdatedMecha);
            } else {
                setIsSheetOpen(open);
            }
          }}
        />
      )}
    </div>
  );
}
