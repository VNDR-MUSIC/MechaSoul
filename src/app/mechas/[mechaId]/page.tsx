
"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Mecha } from '@/lib/types';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PageTitle } from '@/components/game/PageTitle';
import { Bot, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

const ensureMechaDataIntegrity = (mecha: Mecha): Mecha => {
  return {
    ...mecha,
    pilot: mecha.pilot || undefined,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
  };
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

  useEffect(() => {
    if (!isClient || !mechaId) return;

    setIsLoading(true);
    let foundMecha: Mecha | null = null;
    
    // Check lastForgedMecha
    const storedLastForgedMechaRaw = localStorage.getItem('lastForgedMecha');
    if (storedLastForgedMechaRaw) {
      try {
        const forged = JSON.parse(storedLastForgedMechaRaw) as Mecha;
        if (forged.id === mechaId) {
          foundMecha = ensureMechaDataIntegrity(forged);
        }
      } catch (e) {
        console.error("Error parsing lastForgedMecha from localStorage", e);
      }
    }
    
    // If not found in lastForgedMecha, check recentlyForgedMechas
    if (!foundMecha) {
      const recentlyForgedMechasRaw = localStorage.getItem('recentlyForgedMechas');
      if (recentlyForgedMechasRaw) {
          try {
              const recentlyForged = JSON.parse(recentlyForgedMechasRaw) as Mecha[];
              const mechaFromRecent = recentlyForged.find(m => m.id === mechaId);
              if (mechaFromRecent) {
                foundMecha = ensureMechaDataIntegrity(mechaFromRecent);
              }
          } catch (e) {
              console.error("Error parsing recently forged mechas from localStorage", e);
          }
      }
    }

    if (foundMecha) {
      setSelectedMecha(foundMecha);
      setIsSheetOpen(true);
    } else {
      setSelectedMecha(null);
    }
    setIsLoading(false);
  }, [mechaId, isClient]);

  const handleSheetOpenChange = (open: boolean) => {
    setIsSheetOpen(open);
    if (!open) {
      router.push('/my-mechas'); 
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
        <p className="text-muted-foreground">The Mecha with ID "{mechaId}" could not be found in your records.</p>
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
        subtitle={`Details for ${selectedMecha.coreClass} class Mecha`}
        icon={<Bot size={36} />}
      />
      <MechaDetailsSheet
        mecha={selectedMecha}
        isOpen={isSheetOpen}
        onOpenChange={handleSheetOpenChange}
      />
      {isSheetOpen && (
        <div className="mt-8 text-center text-muted-foreground/70 italic">
          <p>Viewing details for {selectedMecha.name}. Close the side panel to return.</p>
        </div>
      )}
    </div>
  );
}
