
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { PilotCard } from '@/components/game/PilotCard';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Pilot, Mecha, Species, PilotSex, UserProfileData } from '@/lib/types';
import { User, Info, PlusCircle, Loader2, AlertTriangle, LogIn, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, type Timestamp, limit, startAfter } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { toDate } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PAGE_SIZE = 10;

const PILOT_SPECIES: Species[] = ['Human', 'Alien Humanoid', 'AI Construct'];
const PILOT_SEXES: PilotSex[] = ['Male', 'Female', 'Non-binary', 'Unspecified'];


const ensurePilotDataIntegrity = (pilotData: any, ownerInfo?: Pilot['ownerInfo']): Pilot => {
  const pilot = { ...pilotData } as Pilot;

  return {
    ...pilot,
    avatarUrl: pilot.avatarUrl || null,
    backstory: pilot.backstory || "A skilled operative.",
    pronouns: pilot.pronouns || undefined,
    voiceLines: pilot.voiceLines || undefined,
    boostType: pilot.boostType || 'None',
    boostAmount: pilot.boostAmount || 0,
    assignedMechaId: pilot.assignedMechaId || null,
    lastPilotedTimestamp: toDate(pilot.lastPilotedTimestamp),
    lastPilotedMechaId: pilot.lastPilotedMechaId || null,
    createdAt: toDate(pilot.createdAt),
    updatedAt: toDate(pilot.updatedAt),
    ownerInfo: ownerInfo || undefined,
  };
};

const ensureMechaDataIntegrity = (mechaData: any): Mecha => ({
  ...mechaData,
  imageUrl: mechaData.imageUrl || null,
});


export default function MyPilotsPage() {
  const [allPilots, setAllPilots] = useState<Pilot[]>([]);
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  const { user, loading: authLoading, userProfile } = useAuth();
  const isOnline = useNetworkStatus();

  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [sexFilter, setSexFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt_desc');


  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadRosterAndMechas = useCallback(async (loadMore = false) => {
    if (!isClient || !db || authLoading) {
      if (!authLoading && !user) setIsLoading(false);
      return;
    }
    
    if (loadMore) {
        setIsLoadingMore(true);
    } else {
        setIsLoading(true);
        setAllPilots([]);
        setLastVisible(null);
        setHasMore(true);
    }


    try {
      if (!user) {
        setAllPilots([]);
        setMyMechas([]);
        return;
      }
      
      const ownerInfo = { displayName: userProfile?.displayName || user.displayName, photoURL: userProfile?.photoURL || user.photoURL };

      // Pilot query
      const [sortField, sortDirection] = sortBy.split('_') as ['createdAt' | 'name', 'asc' | 'desc'];
      let pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", user.uid), orderBy(sortField, sortDirection), limit(PAGE_SIZE));

      if (loadMore && lastVisible) {
        pilotsQuery = query(pilotsQuery, startAfter(lastVisible));
      }

      const [pilotSnapshots, mechaSnapshots] = await Promise.all([
          getDocs(pilotsQuery),
          // Mechas are needed for the assigned status, load them once
          !loadMore ? getDocs(query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid))) : Promise.resolve(null),
      ]);

      setLastVisible(pilotSnapshots.docs[pilotSnapshots.docs.length - 1]);
      setHasMore(pilotSnapshots.docs.length === PAGE_SIZE);

      const fetchedPilots = pilotSnapshots.docs.map(doc => ensurePilotDataIntegrity({ id: doc.id, ...doc.data() }, ownerInfo));
      
      if (loadMore) {
        setAllPilots(prev => [...prev, ...fetchedPilots]);
      } else {
        setAllPilots(fetchedPilots);
      }

      if (mechaSnapshots) {
        const fetchedMechas = mechaSnapshots.docs.map(doc => ensureMechaDataIntegrity({ id: doc.id, ...doc.data() }));
        setMyMechas(fetchedMechas);
      }

    } catch (error) {
      console.error("Error fetching data from Firestore:", error);
      setAllPilots([]);
      setMyMechas([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [isClient, user, authLoading, userProfile, sortBy, lastVisible]);
  
  const filteredAndSortedPilots = useMemo(() => {
    let result = allPilots;

    if (searchTerm) {
        result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (speciesFilter !== 'All') {
        result = result.filter(p => p.species === speciesFilter);
    }
    if (sexFilter !== 'All') {
        result = result.filter(p => p.sex === sexFilter);
    }

    return result;
  }, [allPilots, searchTerm, speciesFilter, sexFilter]);


  useEffect(() => {
    if(!authLoading) {
        loadRosterAndMechas();
    }
  }, [authLoading, sortBy, speciesFilter, sexFilter]);
  
  // Debounced search
   useEffect(() => {
        const handler = setTimeout(() => {
            if(!authLoading && searchTerm) {
              // This is tricky because search is client-side filtering after a paginated server load.
              // For a true search, we'd need server-side searching.
              // For now, it will only search the currently loaded items.
            }
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm, authLoading]);

  const viewPilotDetails = (pilot: Pilot) => {
    setSelectedPilot(pilot);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (isOpen: boolean) => {
      setIsSheetOpen(isOpen);
      if (!isOpen) {
          setSelectedPilot(null);
          loadRosterAndMechas(); 
      }
  };

  if (!isClient || authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading your Pilot Roster...</p>
      </div>
    );
  }
  
  if (!user && !authLoading) {
     return (
        <div className="space-y-8">
            <PageTitle
                title="My Pilots Roster"
                subtitle="Manage your roster of skilled pilots. Sign in to see your recruits."
                icon={<User size={36} />}
            />
            <Alert variant="default" className="border-accent/30 bg-accent/10">
                <LogIn className="h-5 w-5 text-accent" />
                <AlertTitle className="text-accent">Sign In Required</AlertTitle>
                <AlertDescription>
                Please sign in to view and manage your recruited Pilots.
                </AlertDescription>
            </Alert>
        </div>
     )
  }


  return (
    <div className="space-y-8">
      <PageTitle
        title="My Pilots Roster"
        subtitle="Manage your roster of skilled pilots. View their details and generate their unique narrative audio."
        icon={<User size={36} />}
        actions={
            <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/forge">
                    <PlusCircle className="mr-2 h-5 w-5" /> Recruit New Pilot
                </Link>
            </Button>
        }
      />
      
      {!isOnline && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>You are currently offline</AlertTitle>
          <AlertDescription>
            The data shown might be outdated. Changes will sync automatically when you reconnect.
          </AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col md:flex-row gap-4 p-4 rounded-lg bg-card/50 border border-border/50">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <Input placeholder="Search by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10"/>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
          <Select value={speciesFilter} onValueChange={setSpeciesFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Species" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Species</SelectItem>
              {PILOT_SPECIES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sexFilter} onValueChange={setSexFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Sex" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Sexes/Genders</SelectItem>
              {PILOT_SEXES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger><SelectValue placeholder="Sort By" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt_desc">Newest First</SelectItem>
              <SelectItem value="createdAt_asc">Oldest First</SelectItem>
              <SelectItem value="name_asc">Name (A-Z)</SelectItem>
              <SelectItem value="name_desc">Name (Z-A)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
           <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : filteredAndSortedPilots.length === 0 ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">{allPilots.length === 0 ? 'Roster Empty' : 'No Pilots Match Filters'}</AlertTitle>
          <AlertDescription>
             {allPilots.length === 0 
              ? <>You haven't recruited any Pilots yet. Visit the <Link href="/forge" className="font-semibold underline hover:text-accent-foreground">Forge</Link> to find your first commander!</>
              : "Try adjusting your search or filter criteria to find what you're looking for."
            }
          </AlertDescription>
        </Alert>
      ) : (
        <>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredAndSortedPilots.map((pilot) => {
            const assignedMecha = pilot.assignedMechaId ? myMechas.find(m => m.id === pilot.assignedMechaId) : undefined;
            return (
                <PilotCard
                key={pilot.id}
                pilot={pilot}
                assignedMecha={assignedMecha}
                onViewDetails={viewPilotDetails}
                />
            );
        })}
        </div>
        {hasMore && (
              <div className="text-center mt-8">
                  <Button onClick={() => loadRosterAndMechas(true)} disabled={isLoadingMore}>
                      {isLoadingMore ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Load More
                  </Button>
              </div>
          )}
        </>
      )}

      {selectedPilot && (
        <PilotDetailsSheet
          pilot={selectedPilot}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}
    </div>
  );
}
