
"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Mecha } from '@/lib/types';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PageTitle } from '@/components/game/PageTitle';
import { Bot, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { initialMockMechas } from '@/lib/mockData';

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
    let allMechas = [...initialMockMechas]; // Start with mock data as baseline
    const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');

    if (storedForgedMechaRaw) {
      try {
        const forged = JSON.parse(storedForgedMechaRaw) as Mecha;
        
        // Standardize QR code and pilot data for the forged mecha
        if (!forged.qrCodeUrl || !forged.qrCodeUrl.includes('MechaProfile::')) {
            forged.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forged.id}`;
        }
        if (forged.pilot === undefined) forged.pilot = undefined;
        if (forged.backstory === undefined) forged.backstory = "No detailed backstory available.";
        if (forged.designPhilosophy === undefined) forged.designPhilosophy = "Standard HyperForge construction.";


        // Check if the forged mecha is already in the allMechas list (from initialMockMechas)
        const existingIndex = allMechas.findIndex(m => m.id === forged.id);
        if (existingIndex !== -1) {
          // If it exists, update it, ensuring pilot structure is maintained
           allMechas[existingIndex] = { ...forged, pilot: forged.pilot || undefined, backstory: forged.backstory, designPhilosophy: forged.designPhilosophy };
        } else {
          // If it doesn't exist, add it to the list
          allMechas = [forged, ...allMechas];
        }
      } catch (e) {
        console.error("Error parsing forged mecha from localStorage", e);
      }
    }
    
    // Ensure all mechas in the combined list have at least an undefined pilot if not present, and default lore
    allMechas = allMechas.map(m => ({ 
        ...m, 
        pilot: m.pilot || undefined,
        backstory: m.backstory || "No detailed backstory available.",
        designPhilosophy: m.designPhilosophy || "Standard HyperForge construction." 
    }));

    const foundMecha = allMechas.find(m => m.id === mechaId);
    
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
      setTimeout(() => router.back(), 300); 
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
        <p className="text-muted-foreground">The Mecha with ID "{mechaId}" could not be found.</p>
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
