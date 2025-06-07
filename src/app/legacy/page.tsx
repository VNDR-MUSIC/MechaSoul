
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
// Removed initialMockMechas import
import type { Mecha } from '@/lib/types';
import { Gift, Heart, Info } from 'lucide-react'; // Added Info icon
import { useRouter } from 'next/navigation';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'; // Added Alert components


export default function LegacyPage() {
  const router = useRouter();
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [legacyMechas, setLegacyMechas] = useState<Mecha[]>([]);

  useEffect(() => {
    // Since initialMockMechas is now empty, this will result in an empty array.
    // The "Founder's Legacy" Mechas were part of mock data.
    // If they need to be hardcoded or fetched differently, this logic would change.
    setLegacyMechas([]); 
  }, []);


  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (open: boolean) => {
    setIsSheetOpen(open);
    if (!open) {
      setSelectedMecha(null);
    }
  };


  return (
    <div className="space-y-12">
      <PageTitle
        title="A Legacy Forged"
        subtitle="A special tribute from a father to his sons."
        icon={<Gift size={40} className="text-yellow-400" />}
      />

      <div className="text-center max-w-3xl mx-auto">
        <p className="text-xl text-foreground leading-relaxed">
          To my sons, <span className="font-bold text-primary">Brentwood</span>, <span className="font-bold text-primary">Trenton</span>, and <span className="font-bold text-primary">Maxwell</span>,
        </p>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Your potential is limitless, much like these Mechas forged in your honor. Each one represents a unique strength I see in you. May they serve as a constant reminder of your power, your creativity, and the incredible journeys that lie ahead. Build, innovate, and lead with courage and heart.
        </p>
        <p className="mt-6 text-xl text-foreground flex items-center justify-center">
          With all my love, Dad 
          <Heart className="ml-2 h-6 w-6 text-red-500 fill-red-500" />
        </p>
        <p className="text-lg text-muted-foreground font-semibold">(Preston Johnson)</p>
      </div>

      {legacyMechas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {legacyMechas.map((mecha) => (
            <MechaCard
              key={mecha.id}
              mecha={mecha}
              onViewDetails={viewMechaDetails}
              className="border-2 border-yellow-400/50 shadow-yellow-400/20 hover:shadow-yellow-400/40"
            />
          ))}
        </div>
      ) : (
         <Alert variant="default" className="mt-12 border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">No Legacy Mechas Displayed</AlertTitle>
          <AlertDescription>
            The Founder's Legacy Mechas were special pre-defined units. As all mock data has been cleared, they are not currently shown. This section remains as a tribute.
          </AlertDescription>
        </Alert>
      )}
      
      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}

      <div className="text-center mt-16 text-sm text-muted-foreground">
        <p>These Founder's Legacy Mechas are unique, one-of-a-kind creations, symbolizing an enduring bond and limitless potential.</p>
      </div>
    </div>
  );
}
