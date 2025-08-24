
"use client";

import { useState, useEffect, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Mecha, Pilot } from '@/lib/types';
import { GalleryHorizontal, Loader2 } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MAX_GALLERY_ITEMS = 50;

const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
};

const ensureMechaDataIntegrity = (mechaData: any): Mecha => ({
  ...mechaData,
  createdAt: toDate(mechaData.createdAt),
  updatedAt: toDate(mechaData.updatedAt),
});

const ensurePilotDataIntegrity = (pilotData: any): Pilot => ({
    ...pilotData,
    createdAt: toDate(pilotData.createdAt),
    updatedAt: toDate(pilotData.updatedAt),
});

export default function GalleryPage() {
  const [galleryItems, setGalleryItems] = useState<(Mecha | Pilot)[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const { toast } = useToast();

  const loadGalleryItems = useCallback(async () => {
    if (!db) return;
    setIsLoading(true);
    try {
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(Math.ceil(MAX_GALLERY_ITEMS / 2)));
      const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(Math.floor(MAX_GALLERY_ITEMS / 2)));

      const [mechaSnapshots, pilotSnapshots] = await Promise.all([getDocs(mechasQuery), getDocs(pilotsQuery)]);

      const mechas: Mecha[] = mechaSnapshots.docs.map(docSnap => ensureMechaDataIntegrity({ id: docSnap.id, ...docSnap.data() }));
      const pilots: Pilot[] = pilotSnapshots.docs.map(docSnap => ensurePilotDataIntegrity({ id: docSnap.id, ...docSnap.data() }));
      
      const allItems = [...mechas, ...pilots].sort((a,b) => {
        const dateA = a.createdAt && new Date(a.createdAt as string).getTime() || 0;
        const dateB = b.createdAt && new Date(b.createdAt as string).getTime() || 0;
        return dateB - dateA;
      });
      
      setGalleryItems(allItems.slice(0, MAX_GALLERY_ITEMS));
    } catch (error) {
      console.error("Error loading gallery items:", error);
      toast({ variant: "destructive", title: "Error Loading Gallery", description: "Could not fetch recent creations." });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadGalleryItems();
  }, [loadGalleryItems]);

  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsMechaSheetOpen(true);
  };

  const viewPilotDetails = (pilot: Pilot) => {
    setSelectedPilot(pilot);
    setIsPilotSheetOpen(true);
  };

  const handleMechaSheetChange = (open: boolean) => {
    setIsMechaSheetOpen(open);
    if (!open) setSelectedMecha(null);
  }

  const handlePilotSheetChange = (open: boolean) => {
    setIsPilotSheetOpen(open);
    if (!open) setSelectedPilot(null);
  }

  return (
    <div className="space-y-8">
      <PageTitle 
        title="Global Forge Gallery"
        subtitle="Browse the most recent Mechas and Pilots created by the community."
        icon={<GalleryHorizontal size={36} />}
      />

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      ) : galleryItems.length === 0 ? (
        <Card className="bg-card/70 backdrop-blur-md">
          <CardContent className="p-6 text-center">
            <p className="text-lg font-semibold text-foreground">The Forge is Quiet</p>
            <p className="text-muted-foreground mt-2">No creations have been forged yet. Be the first!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {galleryItems.map((item) => {
            if ('coreClass' in item) { // It's a Mecha
              return (
                <MechaCard
                  key={`gallery-mecha-${item.id}`}
                  mecha={item as Mecha}
                  onViewDetails={viewMechaDetails}
                />
              );
            } else if ('species' in item) { // It's a Pilot
              return (
                <PilotCard
                  key={`gallery-pilot-${item.id}`}
                  pilot={item as Pilot}
                  onViewDetails={viewPilotDetails}
                />
              );
            }
            return null;
          })}
        </div>
      )}

      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isMechaSheetOpen}
          onOpenChange={handleMechaSheetChange}
        />
      )}
      {selectedPilot && (
        <PilotDetailsSheet
          pilot={selectedPilot}
          isOpen={isPilotSheetOpen}
          onOpenChange={handlePilotSheetChange}
        />
      )}
    </div>
  );
}
