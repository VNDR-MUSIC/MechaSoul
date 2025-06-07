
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

export default function MyMechasPage() {
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const loadMechas = () => {
      const allUserMechasMap = new Map<string, Mecha>();

      const processMecha = (mecha: Mecha): Mecha => {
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
      
      const storedLastForgedMechaRaw = localStorage.getItem('lastForgedMecha');
      if (storedLastForgedMechaRaw) {
          try {
              const forged = JSON.parse(storedLastForgedMechaRaw) as Mecha;
              allUserMechasMap.set(forged.id, processMecha(forged));
          } catch (e) {
              console.error("Error parsing forged mecha from localStorage on My Mechas page", e);
          }
      }
      
      const recentlyForgedRaw = localStorage.getItem('recentlyForgedMechas');
      if (recentlyForgedRaw) {
        try {
            const recentlyForgedList = JSON.parse(recentlyForgedRaw) as Mecha[];
            recentlyForgedList.forEach(mecha => {
                allUserMechasMap.set(mecha.id, processMecha(mecha)); // processMecha will handle defaults, Map handles uniqueness
            });
        } catch (e) {
            console.error("Error parsing recently forged mechas on My Mechas page", e);
        }
      }

      setMyMechas(Array.from(allUserMechasMap.values()).sort((a,b) => b.marketValue - a.marketValue));
    };

    if (isClient) {
        loadMechas();
    }
  }, [isClient]);


  const viewMechaDetails = (mecha: Mecha) => {
    const mechaWithInitializedData = {
        ...mecha,
        battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
        marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    };
    setSelectedMecha(mechaWithInitializedData);
    setIsSheetOpen(true);
  };

  const handleSheetClose = (updatedMechaFromSheet?: Mecha) => {
    setIsSheetOpen(false);
    if (updatedMechaFromSheet) {
        const fullyUpdatedMecha = { 
            ...updatedMechaFromSheet, 
            battleHistory: Array.isArray(updatedMechaFromSheet.battleHistory) ? updatedMechaFromSheet.battleHistory : [],
            marketValue: typeof updatedMechaFromSheet.marketValue === 'number' ? updatedMechaFromSheet.marketValue : getInitialMarketValueByRarity(updatedMechaFromSheet.rarity)
        };

        setMyMechas(prevMechas =>
            prevMechas.map(m =>
                m.id === fullyUpdatedMecha.id ? fullyUpdatedMecha : m
            ).sort((a,b) => b.marketValue - a.marketValue)
        );
        
        // Update localStorage for lastForgedMecha if it's the one being updated
        const lastForgedMechaRaw = localStorage.getItem('lastForgedMecha');
        if (lastForgedMechaRaw) {
            try {
                const lastForged = JSON.parse(lastForgedMechaRaw) as Mecha;
                if (lastForged.id === fullyUpdatedMecha.id) {
                    localStorage.setItem('lastForgedMecha', JSON.stringify(fullyUpdatedMecha));
                }
            } catch(e) { console.error(e); }
        }
        // Update in recentlyForgedMechas as well
        const recentlyForgedRaw = localStorage.getItem('recentlyForgedMechas');
        if (recentlyForgedRaw) {
            try {
                let recentlyForgedList = JSON.parse(recentlyForgedRaw) as Mecha[];
                const index = recentlyForgedList.findIndex(m => m.id === fullyUpdatedMecha.id);
                if (index !== -1) {
                    recentlyForgedList[index] = fullyUpdatedMecha;
                    localStorage.setItem('recentlyForgedMechas', JSON.stringify(recentlyForgedList));
                } else { // If it wasn't in recent but is lastForged, add it to recent
                    const lastForged = JSON.parse(localStorage.getItem('lastForgedMecha') || '{}') as Mecha;
                    if (lastForged.id === fullyUpdatedMecha.id) {
                        recentlyForgedList.unshift(fullyUpdatedMecha); // Add to start
                        localStorage.setItem('recentlyForgedMechas', JSON.stringify(recentlyForgedList.slice(0, 15))); // Keep recent list tidy
                    }
                }
            } catch(e) { console.error(e); }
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
                let potentiallyUpdatedMecha = selectedMecha;
                const lastForgedRaw = localStorage.getItem('lastForgedMecha');
                if (lastForgedRaw) {
                    try {
                        const lastForged = JSON.parse(lastForgedRaw) as Mecha;
                        if (lastForged.id === selectedMecha.id) {
                            potentiallyUpdatedMecha = lastForged;
                        }
                    } catch (e) { /* ignore error */ }
                }
                const recentlyForgedRawLS = localStorage.getItem('recentlyForgedMechas');
                if (recentlyForgedRawLS) {
                     try {
                        const recentlyForgedListLS = JSON.parse(recentlyForgedRawLS) as Mecha[];
                        const foundInRecent = recentlyForgedListLS.find(m => m.id === selectedMecha.id);
                        if (foundInRecent) {
                            potentiallyUpdatedMecha = foundInRecent;
                        }
                    } catch (e) { /* ignore error */ }
                }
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
