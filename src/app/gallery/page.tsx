
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Mecha, Pilot, UserProfileData } from '@/lib/types';
import { GalleryHorizontal, Loader2, Search } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs, where, startAfter } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { toDate } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const PAGE_SIZE = 15;

const ensureMechaDataIntegrity = (mechaData: any, ownerInfo?: Mecha['ownerInfo']): Mecha => ({
  ...mechaData,
  createdAt: toDate(mechaData.createdAt),
  updatedAt: toDate(mechaData.updatedAt),
  ownerInfo: ownerInfo || mechaData.ownerInfo || undefined,
  pilots: mechaData.pilots || [],
  pilotIds: mechaData.pilotIds || [],
});

const ensurePilotDataIntegrity = (pilotData: any, ownerInfo?: Pilot['ownerInfo']): Pilot => ({
    ...pilotData,
    createdAt: toDate(pilotData.createdAt),
    updatedAt: toDate(pilotData.updatedAt),
    ownerInfo: ownerInfo || pilotData.ownerInfo || undefined,
});

export default function GalleryPage() {
  const [galleryItems, setGalleryItems] = useState<(Mecha | Pilot)[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastVisibleMecha, setLastVisibleMecha] = useState<any>(null);
  const [lastVisiblePilot, setLastVisiblePilot] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);

  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [itemTypeFilter, setItemTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt_desc');


  const loadGalleryItems = useCallback(async (loadMore = false) => {
    if (!db) return;

    if (loadMore) {
        setIsLoadingMore(true);
    } else {
        setIsLoading(true);
        setGalleryItems([]);
        setLastVisibleMecha(null);
        setLastVisiblePilot(null);
        setHasMore(true);
    }
    
    try {
      const [sortField, sortDirection] = sortBy.split('_');

      const mechasQuery = query(
        collection(db, MECHA_COLLECTION_NAME),
        orderBy(sortField, sortDirection as 'asc' | 'desc'),
        ...(loadMore && lastVisibleMecha ? [startAfter(lastVisibleMecha)] : []),
        limit(PAGE_SIZE)
      );
      const pilotsQuery = query(
        collection(db, PILOT_COLLECTION_NAME),
        orderBy(sortField, sortDirection as 'asc' | 'desc'),
        ...(loadMore && lastVisiblePilot ? [startAfter(lastVisiblePilot)] : []),
        limit(PAGE_SIZE)
      );

      const [mechaSnapshots, pilotSnapshots] = await Promise.all([getDocs(mechasQuery), getDocs(pilotsQuery)]);
      
      setLastVisibleMecha(mechaSnapshots.docs[mechaSnapshots.docs.length - 1]);
      setLastVisiblePilot(pilotSnapshots.docs[pilotSnapshots.docs.length - 1]);

      if(mechaSnapshots.empty && pilotSnapshots.empty) {
        setHasMore(false);
      }

      const mechas: Mecha[] = mechaSnapshots.docs
        .map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as Mecha))
        .filter(mecha => mecha.status !== 'archived');

      const pilots: Pilot[] = pilotSnapshots.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));

      const userIds = new Set([...mechas.map(m => m.userId), ...pilots.map(p => p.userId)].filter(Boolean) as string[]);
      const userProfiles = new Map<string, UserProfileData>();
      
      if (userIds.size > 0) {
        const userIdChunks = [...userIds].reduce((acc, item, index) => {
            const chunkIndex = Math.floor(index / 30);
            if (!acc[chunkIndex]) acc[chunkIndex] = [];
            acc[chunkIndex].push(item);
            return acc;
        }, [] as string[][]);

        for (const chunk of userIdChunks) {
             const usersQuery = query(collection(db, USER_PROFILES_COLLECTION), where('uid', 'in', chunk));
             const usersSnapshot = await getDocs(usersQuery);
             usersSnapshot.forEach(doc => userProfiles.set(doc.id, doc.data() as UserProfileData));
        }
      }

      const mechasWithOwners = mechas.map(m => {
        const owner = m.userId ? userProfiles.get(m.userId) : null;
        return ensureMechaDataIntegrity(m, owner ? { displayName: owner.displayName, photoURL: owner.photoURL } : undefined);
      });
      
      const pilotsWithOwners = pilots.map(p => {
        const owner = p.userId ? userProfiles.get(p.userId) : null;
        return ensurePilotDataIntegrity(p, owner ? { displayName: owner.displayName, photoURL: owner.photoURL } : undefined);
      });
      
      const newItems = [...mechasWithOwners, ...pilotsWithOwners];
      
      if (loadMore) {
        setGalleryItems(prev => [...prev, ...newItems]);
      } else {
        setGalleryItems(newItems);
      }

    } catch (error) {
      console.error("Error loading gallery items:", error);
      toast({ variant: "destructive", title: "Error Loading Gallery", description: "Could not fetch recent creations." });
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [toast, sortBy, lastVisibleMecha, lastVisiblePilot]);

  useEffect(() => {
    loadGalleryItems();
  }, [sortBy]);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
        if(searchTerm === '') {
            loadGalleryItems();
        } else {
            // Client-side search on already loaded items
            // For a full server-side search, a more complex setup is needed (e.g., with Algolia)
        }
    }, 500);

    return () => clearTimeout(handler);
  }, [searchTerm, loadGalleryItems]);

  const filteredAndSortedItems = useMemo(() => {
    let result = galleryItems;

    if (itemTypeFilter !== 'All') {
        result = result.filter(item => {
            if (itemTypeFilter === 'Mechas') return 'coreClass' in item;
            if (itemTypeFilter === 'Pilots') return 'species' in item;
            return true;
        });
    }

    if (searchTerm) {
      result = result.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    
    // Sort again on client after filtering, if sortBy is not handled by the query
    result.sort((a,b) => {
        const [sortField, sortDir] = sortBy.split('_');
        const dateA = a.createdAt ? new Date(a.createdAt as string).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt as string).getTime() : 0;
        if (sortDir === 'asc') return dateA - dateB;
        return dateB - dateA;
    });
    
    return result;

  }, [galleryItems, searchTerm, itemTypeFilter, sortBy]);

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

       <div className="flex flex-col md:flex-row gap-4 p-4 rounded-lg bg-card/50 border border-border/50">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <Input placeholder="Search by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10"/>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full md:w-auto">
          <Select value={itemTypeFilter} onValueChange={setItemTypeFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Types</SelectItem>
              <SelectItem value="Mechas">Mechas</SelectItem>
              <SelectItem value="Pilots">Pilots</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger><SelectValue placeholder="Sort By" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt_desc">Newest First</SelectItem>
              <SelectItem value="createdAt_asc">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      ) : filteredAndSortedItems.length === 0 ? (
        <Card className="bg-card/70 backdrop-blur-md">
          <CardContent className="p-6 text-center">
            <p className="text-lg font-semibold text-foreground">The Forge is Quiet</p>
            <p className="text-muted-foreground mt-2">No creations match your filters. Try a different search!</p>
          </CardContent>
        </Card>
      ) : (
        <>
        <div className="w-full columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-4">
          {filteredAndSortedItems.map((item) => (
            <div key={'coreClass' in item ? `mecha-${item.id}` : `pilot-${item.id}`} className="mb-4 break-inside-avoid">
              {'coreClass' in item ? (
                <MechaCard mecha={item as Mecha} onViewDetails={viewMechaDetails} />
              ) : (
                <PilotCard pilot={item as Pilot} onViewDetails={viewPilotDetails} />
              )}
            </div>
          ))}
        </div>
         {hasMore && (
              <div className="text-center mt-8">
                  <Button onClick={() => loadGalleryItems(true)} disabled={isLoadingMore}>
                      {isLoadingMore ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Load More
                  </Button>
              </div>
          )}
        </>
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
