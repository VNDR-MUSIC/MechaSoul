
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
import { initialMockMechas } from '@/lib/mockData'; // Import from new location

export default function MyMechasPage() {
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // In a real app, fetch user's mechas. For now, use mock data.
    // Add some randomly generated ones if localstorage indicates some were forged
    const storedForgedMecha = localStorage.getItem('lastForgedMecha');
    let currentMechas = [...initialMockMechas]; // Use imported mock data

    if (storedForgedMecha) {
        try {
            const forged = JSON.parse(storedForgedMecha) as Mecha;
             // Ensure QR code for forged mecha is also in the new format
            forged.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forged.id}`;
            if (!currentMechas.find(m => m.id === forged.id)) {
                 currentMechas = [forged, ...currentMechas];
            }
        } catch (e) {
            console.error("Error parsing forged mecha from localStorage", e);
        }
    }
    setMyMechas(currentMechas);
  }, []);


  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };
  
  // This is to avoid hydration mismatch with localStorage access for WalletConnectButton or similar.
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
            setIsSheetOpen(open);
            if (!open) {
              // Potentially refresh the list if mecha data (e.g., minted status) changed
              // For now, just close. A real app might refetch or update state.
              const foundMecha = myMechas.find(m => m.id === selectedMecha.id);
              if (foundMecha && selectedMecha.minted !== undefined && foundMecha.minted !== selectedMecha.minted) {
                 setMyMechas(prev => prev.map(m => m.id === selectedMecha.id ? {...m, minted: selectedMecha.minted} : m));
              }
            }
          }}
        />
      )}
    </div>
  );
}
