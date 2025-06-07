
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

export default function MyMechasPage() {
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const loadMechas = () => {
      const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');
      const userForgedMechas: Mecha[] = [];

      if (storedForgedMechaRaw) {
          try {
              let forged = JSON.parse(storedForgedMechaRaw) as Mecha;
              // Ensure QR code and pilot data are present or defaulted
              if (!forged.qrCodeUrl || !forged.qrCodeUrl.includes('MechaProfile::')) {
                forged.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forged.id}`;
              }
              if (forged.pilot === undefined) forged.pilot = undefined;
              if (forged.backstory === undefined) forged.backstory = "No detailed backstory available.";
              if (forged.designPhilosophy === undefined) forged.designPhilosophy = "Standard HyperForge construction.";
              if (forged.battleHistory === undefined) forged.battleHistory = []; // Initialize battle history

              userForgedMechas.push(forged);
          } catch (e) {
              console.error("Error parsing forged mecha from localStorage on My Mechas page", e);
          }
      }
      setMyMechas(userForgedMechas);
    };

    if (isClient) {
        loadMechas();
    }
  }, [isClient]);


  const viewMechaDetails = (mecha: Mecha) => {
    // Ensure battleHistory is an array before opening the sheet
    const mechaWithInitializedHistory = {
        ...mecha,
        battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    };
    setSelectedMecha(mechaWithInitializedHistory);
    setIsSheetOpen(true);
  };

  const handleSheetClose = (updatedMechaFromSheet?: Mecha) => {
    setIsSheetOpen(false);
    // If the sheet provided an updated mecha (e.g., after minting or voice line generation),
    // update it in the MyMechas list.
    if (updatedMechaFromSheet) {
        setMyMechas(prevMechas =>
            prevMechas.map(m =>
                m.id === updatedMechaFromSheet.id ? { ...updatedMechaFromSheet, battleHistory: Array.isArray(updatedMechaFromSheet.battleHistory) ? updatedMechaFromSheet.battleHistory : [] } : m
            )
        );
        // Also update localStorage if this was the lastForgedMecha
        if (updatedMechaFromSheet.id === localStorage.getItem('lastForgedMechaId')) { // Assuming you might store just ID
            localStorage.setItem('lastForgedMecha', JSON.stringify(updatedMechaFromSheet));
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
                // If the sheet is closing, we might want to update `myMechas` state
                // if `selectedMecha` was modified within the sheet (e.g., minted, voice lines generated)
                // This requires `MechaDetailsSheet` to somehow communicate back changes or for `selectedMecha` to be a reference
                // to an item in `myMechas` that gets mutated. For simplicity now, we'll just close.
                // A more robust way is for MechaDetailsSheet to have an onSave or onUpdate prop.
                // For now, we assume direct localStorage updates from sheet for things like minting.
                const currentForged = localStorage.getItem('lastForgedMecha');
                if(currentForged) {
                    const updatedSelected = JSON.parse(currentForged) as Mecha;
                    if(updatedSelected.id === selectedMecha.id) {
                        handleSheetClose(updatedSelected);
                        return;
                    }
                }
                handleSheetClose(selectedMecha); // Pass the current state of selectedMecha back
            } else {
                setIsSheetOpen(open);
            }
          }}
        />
      )}
    </div>
  );
}
