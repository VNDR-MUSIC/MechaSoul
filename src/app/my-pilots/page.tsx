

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
import { collection, query, where, getDocs, orderBy, type Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { toDate } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';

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

// Simplified Mecha integrity function for this page's purpose
const ensureMechaDataIntegrity = (mechaData: any): Mecha => ({
  ...mechaData,
  imageUrl: mechaData.imageUrl || null,
});


export default function MyPilotsPage() {
  const [myPilots, setMyPilots] = useState<Pilot[]>([]);
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user, loading: authLoading, userProfile } = useAuth();
  const isOnline = useNetworkStatus();

  // States for filtering and sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState('All');
  const [sexFilter, setSexFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt_desc');


  useEffect(() => {
    setIsClient(true);
  }, []);

  const loadRosterAndMechas = useCallback(async () => {
    if (!isClient || !db || authLoading) {
      if (!authLoading && !user) setIsLoading(false);
      return;
    }
    setIsLoading(true);

    try {
      if (!user) {
        setMyPilots([]);
        setMyMechas([]);
        return;
      }
      
      const ownerInfo = { displayName: userProfile?.displayName || user.displayName, photoURL: userProfile?.photoURL || user.photoURL };

      // Fetch both pilots and mechas in parallel
      const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", user.uid));
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid));
      
      const [pilotSnapshots, mechaSnapshots] = await Promise.all([
          getDocs(pilotsQuery),
          getDocs(mechasQuery),
      ]);

      if (!isOnline && (pilotSnapshots.metadata.fromCache || mechaSnapshots.metadata.fromCache)) {
          console.log("MyPilotsPage: Data served from cache while offline.");
      }

      const fetchedPilots = pilotSnapshots.docs.map(doc => ensurePilotDataIntegrity({ id: doc.id, ...doc.data() }, ownerInfo));
      const fetchedMechas = mechaSnapshots.docs.map(doc => ensureMechaDataIntegrity({ id: doc.id, ...doc.data() }));

      setMyPilots(fetchedPilots);
      setMyMechas(fetchedMechas);

    } catch (error) {
      console.error("Error fetching data from Firestore:", error);
      setMyPilots([]);
      setMyMechas([]);
    } finally {
      setIsLoading(false);
    }
  }, [isClient, user, authLoading, isOnline, userProfile]);
  
  const filteredAndSortedPilots = useMemo(() => {
    let result = myPilots;

    if (searchTerm) {
        result = result.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (speciesFilter !== 'All') {
        result = result.filter(p => p.species === speciesFilter);
    }
    if (sexFilter !== 'All') {
        result = result.filter(p => p.sex === sexFilter);
    }

    const [sortKey, sortDir] = sortBy.split('_');
    result.sort((a, b) => {
        let valA: any, valB: any;

        if (sortKey === 'createdAt') {
            valA = a.createdAt ? new Date(a.createdAt as string).getTime() : 0;
            valB = b.createdAt ? new Date(b.createdAt as string).getTime() : 0;
        } else { // name
            valA = a.name.toLowerCase();
            valB = b.name.toLowerCase();
        }

        if (valA < valB) return sortDir === 'asc' ? -1 : 1;
        if (valA > valB) return sortDir === 'asc' ? 1 : -1;
        return 0;
    });

    return result;
  }, [myPilots, searchTerm, speciesFilter, sexFilter, sortBy]);


  useEffect(() => {
    if(!authLoading) {
        loadRosterAndMechas();
    }
  }, [loadRosterAndMechas, authLoading]);

  const viewPilotDetails = (pilot: Pilot) => {
    setSelectedPilot(pilot);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (isOpen: boolean) => {
      setIsSheetOpen(isOpen);
      if (!isOpen) {
          setSelectedPilot(null);
          // Refresh list when sheet is closed in case of updates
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
          <AlertTitle className="text-accent">{myPilots.length === 0 ? 'Roster Empty' : 'No Pilots Match Filters'}</AlertTitle>
          <AlertDescription>
             {myPilots.length === 0 
              ? <>You haven't recruited any Pilots yet. Visit the <Link href="/forge" className="font-semibold underline hover:text-accent-foreground">Forge</Link> to find your first commander!</>
              : "Try adjusting your search or filter criteria to find what you're looking for."
            }
          </AlertDescription>
        </Alert>
      ) : (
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
