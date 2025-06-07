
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
    setIsClient(true); // Ensure client-side specific code runs after mount
  }, []);

  useEffect(() => {
    if (!isClient || !mechaId) return; // Wait for client and mechaId

    setIsLoading(true);
    let allMechas = [...initialMockMechas];
    const storedForgedMecha = localStorage.getItem('lastForgedMecha');

    if (storedForgedMecha) {
      try {
        const forged = JSON.parse(storedForgedMecha) as Mecha;
        // Ensure QR code for forged mecha is also in the new format if it's being added
        if (!forged.qrCodeUrl || !forged.qrCodeUrl.includes('MechaProfile::')) {
            forged.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forged.id}`;
        }
        if (!allMechas.find(m => m.id === forged.id)) {
          allMechas = [forged, ...allMechas];
        }
      } catch (e) {
        console.error("Error parsing forged mecha from localStorage", e);
      }
    }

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
      // Brief delay to allow sheet animation to complete before navigation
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
      {/* Add a subtle hint that the main content is behind the sheet if sheet is open */}
      {isSheetOpen && (
        <div className="mt-8 text-center text-muted-foreground/70 italic">
          <p>Viewing details for {selectedMecha.name}. Close the side panel to return.</p>
        </div>
      )}
    </div>
  );
}
