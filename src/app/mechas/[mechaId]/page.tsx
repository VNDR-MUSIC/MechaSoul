
"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Mecha } from '@/lib/types';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PageTitle } from '@/components/game/PageTitle';
import { Bot, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
// Removed initialMockMechas import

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
    const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');
    const recentlyForgedMechasRaw = localStorage.getItem('recentlyForgedMechas');

    const allUserMechas: Mecha[] = [];

    if (storedForgedMechaRaw) {
      try {
        const forged = JSON.parse(storedForgedMechaRaw) as Mecha;
        allUserMechas.push({
            ...forged,
            pilot: forged.pilot || undefined,
            backstory: forged.backstory || "No detailed backstory available.",
            designPhilosophy: forged.designPhilosophy || "Standard HyperForge construction.",
            battleHistory: Array.isArray(forged.battleHistory) ? forged.battleHistory : [],
            qrCodeUrl: forged.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forged.id}`,
        });
      } catch (e) {
        console.error("Error parsing forged mecha from localStorage", e);
      }
    }
    
    if (recentlyForgedMechasRaw) {
        try {
            const recentlyForged = JSON.parse(recentlyForgedMechasRaw) as Mecha[];
            recentlyForged.forEach(forged => {
                if (!allUserMechas.find(m => m.id === forged.id)) { // Avoid duplicates
                    allUserMechas.push({
                        ...forged,
                        pilot: forged.pilot || undefined,
                        backstory: forged.backstory || "No detailed backstory available.",
                        designPhilosophy: forged.designPhilosophy || "Standard HyperForge construction.",
                        battleHistory: Array.isArray(forged.battleHistory) ? forged.battleHistory : [],
                        qrCodeUrl: forged.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forged.id}`,
                    });
                }
            });
        } catch (e) {
            console.error("Error parsing recently forged mechas from localStorage", e);
        }
    }


    foundMecha = allUserMechas.find(m => m.id === mechaId) || null;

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
      // Navigate back or to a default page if the sheet is closed
      // Using router.back() might be too aggressive if the page was loaded directly
      // Consider navigating to '/my-mechas' or '/forge'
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
