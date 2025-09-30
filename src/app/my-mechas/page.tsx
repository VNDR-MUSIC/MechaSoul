
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha, Pilot, MechaStats, UserProfileData } from '@/lib/types';
import { Bot, Info, PlusCircle, Loader2, AlertTriangle, Trash2, LogIn, Search, ChevronsUpDown, Handshake, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, type Timestamp, getDocsFromCache, limit, startAfter } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useToast } from '@/hooks/use-toast';
import { scrapMecha } from '@/lib/marketplace-actions';
import { SellMechaModal } from '@/components/game/SellMechaModal';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toDate } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MECHA_RARITIES: Mecha['rarity'][] = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"];
const PAGE_SIZE = 10;

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const defaultStats: MechaStats = { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 };

const ensurePilotDataIntegrity = (pilot: Pilot): Pilot => ({
  ...pilot,
  boostType: pilot.boostType || 'None',
  boostAmount: pilot.boostAmount || 0,
  assignedMechaId: pilot.assignedMechaId || null,
  lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
  lastPilotedMechaId: pilot.lastPilotedMechaId || null,
});

const ensureMechaDataIntegrity = (mechaData: any, allPilots: Pilot[], ownerInfo?: Mecha['ownerInfo']): Mecha => {
  const mecha = { ...mechaData } as Mecha;
  
  let resolvedPilots: Pilot[] = [];
  if (mecha.pilotIds && Array.isArray(mecha.pilotIds)) {
    resolvedPilots = mecha.pilotIds
      .map(pid => allPilots.find(p => p.id === pid))
      .filter((p): p is Pilot => !!p)
      .map(ensurePilotDataIntegrity);
  }

  return {
    ...mecha,
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    pilots: resolvedPilots,
    pilotIds: mecha.pilotIds || [],
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    stats: mecha.stats || defaultStats,
    isListed: mecha.isListed || false,
    createdAt: toDate(mecha.createdAt),
    updatedAt: toDate(mecha.updatedAt),
    ownerInfo: ownerInfo || undefined,
  };
};

const getAllUserPilotsFromFirestore = async (userId?: string | null): Promise<Pilot[]> => {
  if (!db || !userId) return [];
  try {
    const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", userId));
    const querySnapshot = await getDocs(pilotsQuery);
    return querySnapshot.docs.map(doc => ensurePilotDataIntegrity({ id: doc.id, ...doc.data() } as Pilot));
  } catch (error) {
    console.error("Error fetching pilots from Firestore:", error);
    return [];
  }
};

const P2P_BANNER_DISMISSED_KEY = 'mechasoul_p2p_banner_dismissed';

export default function MyMechasPage() {
  const [allMechas, setAllMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
  
  const { user, loading: authLoading, userProfile } = useAuth();
  const isOnline = useNetworkStatus();
  const { toast } = useToast();

  const [mechaToScrap, setMechaToScrap] = useState<Mecha | null>(null);
  const [isScrapConfirmOpen, setIsScrapConfirmOpen] = useState(false);
  const [isScrapping, setIsScrapping] = useState(false);

  const [mechaToSell, setMechaToSell] = useState<Mecha | null>(null);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  
  const [isP2PBannerVisible, setIsP2PBannerVisible] = useState(false);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [rarityFilter, setRarityFilter] = useState('All');
  const [mintedFilter, setMintedFilter] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt_desc');


  useEffect(() => {
    setIsClient(true);
    if (localStorage.getItem(P2P_BANNER_DISMISSED_KEY) !== 'true') {
        const timer = setTimeout(() => {
            setIsP2PBannerVisible(true);
        }, 1000);
        return () => clearTimeout(timer);
    }
  }, []);

  const dismissP2PBanner = () => {
      localStorage.setItem(P2P_BANNER_DISMISSED_KEY, 'true');
      setIsP2PBannerVisible(false);
  };

  const loadMechas = useCallback(async (loadMore = false) => {
    if (!isClient || !db || authLoading) return;
    
    if (!user) {
      setAllMechas([]);
      setIsLoading(false);
      return;
    }
    
    if (loadMore) {
        setIsLoadingMore(true);
    } else {
        setIsLoading(true);
        setAllMechas([]); // Reset for a fresh load/filter change
        setLastVisible(null);
        setHasMore(true);
    }

    try {
      const allPilots = await getAllUserPilotsFromFirestore(user.uid); 
      
      let mechasQuery;
      const [sortField, sortDirection] = sortBy.split('_') as ['createdAt' | 'marketValue' | 'rarity', 'asc' | 'desc'];

      let q = query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid), orderBy(sortField, sortDirection), limit(PAGE_SIZE));

      if (loadMore && lastVisible) {
        q = query(q, startAfter(lastVisible));
      }

      let querySnapshot;
      try {
        querySnapshot = await getDocs(q);
      } catch (e) {
        if (!isOnline) {
          console.log("Fetching from cache due to being offline.");
          querySnapshot = await getDocsFromCache(q);
        } else {
          throw e;
        }
      }

      if (!isOnline && querySnapshot.metadata.fromCache) {
          toast({ title: 'Offline Mode', description: 'Hangar data is being shown from local cache.' });
      }
      
      const ownerInfo = { displayName: userProfile?.displayName || user.displayName, photoURL: userProfile?.photoURL || user.photoURL };

      const fetchedMechas = querySnapshot.docs
        .map(doc => ensureMechaDataIntegrity({ id: doc.id, ...doc.data() }, allPilots, ownerInfo))
        .filter(mecha => mecha.status !== 'archived');
      
      setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
      setHasMore(querySnapshot.docs.length === PAGE_SIZE);

      if (loadMore) {
        setAllMechas(prev => [...prev, ...fetchedMechas]);
      } else {
        setAllMechas(fetchedMechas);
      }

    } catch (error) {
      console.error("Error fetching Mechas from Firestore:", error);
      toast({ variant: 'destructive', title: 'Load Error', description: 'Could not fetch your Mechas hangar.'});
      setAllMechas([]);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [isClient, user, authLoading, isOnline, toast, userProfile, sortBy, lastVisible]);
  
  const filteredAndSortedMechas = useMemo(() => {
    let result = allMechas;

    if (searchTerm) {
      result = result.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (rarityFilter !== 'All') {
      result = result.filter(m => m.rarity === rarityFilter);
    }
    if (mintedFilter !== 'All') {
      result = result.filter(m => !!m.minted === (mintedFilter === 'Minted'));
    }

    return result;
  }, [allMechas, searchTerm, rarityFilter, mintedFilter]);

  useEffect(() => {
    if (!authLoading) {
      loadMechas();
    }
  }, [authLoading, sortBy, rarityFilter, mintedFilter]);
  
  // Debounced search
   useEffect(() => {
        const handler = setTimeout(() => {
            if(!authLoading) {
              loadMechas();
            }
        }, 500); // 500ms delay

        return () => {
            clearTimeout(handler);
        };
    }, [searchTerm, authLoading]);


  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (isOpen: boolean, updatedMechaFromSheet?: Mecha) => {
    setIsSheetOpen(isOpen);
    if (!isOpen) {
      setSelectedMecha(null);
      // Optimistically update if data is passed back
      if (updatedMechaFromSheet) {
        setAllMechas(prevMechas => prevMechas.map(m => m.id === updatedMechaFromSheet.id ? updatedMechaFromSheet : m));
      } else {
        loadMechas();
      }
    }
  };

  const handleScrapClick = (mecha: Mecha) => {
    if (mecha.isListed) {
        toast({
            variant: 'destructive',
            title: 'Action Not Allowed',
            description: 'You cannot scrap a Mecha that is currently listed on the marketplace.',
        });
        return;
    }
    setMechaToScrap(mecha);
    setIsScrapConfirmOpen(true);
  };

  const handleConfirmScrap = async () => {
    if (!mechaToScrap || !user) return;

    setIsScrapping(true);
    try {
      const result = await scrapMecha(mechaToScrap.id, user.uid);
      if (result.success) {
        toast({ title: "Mecha Scrapped!", description: `You received ${result.vsdGained} VSD Lite.`});
        setAllMechas(prev => prev.filter(m => m.id !== mechaToScrap.id));
        setIsScrapConfirmOpen(false);
        setMechaToScrap(null);
      } else {
        throw new Error(result.error || "An unknown error occurred.");
      }
    } catch (error) {
      toast({ variant: 'destructive', title: "Scrapping Failed", description: (error as Error).message });
    } finally {
      setIsScrapping(false);
    }
  };

  const handleSellClick = (mecha: Mecha) => {
    setMechaToSell(mecha);
    setIsSellModalOpen(true);
  };

  const handleListingUpdate = (mechaId: string, isListed: boolean) => {
    setAllMechas(prev => prev.map(m => m.id === mechaId ? {...m, isListed} : m));
  };


  if (!isClient || authLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading your Hangar...</p>
      </div>
    );
  }
  
  if (!user && !authLoading) {
     return (
        <div className="space-y-8">
            <PageTitle
                title="My Mechas Hangar"
                subtitle="Manage your collection of powerful Mecha Soul Bots. Sign in to see your Mechas."
                icon={<Bot size={36} />}
            />
            <Alert variant="default" className="border-accent/30 bg-accent/10">
                <LogIn className="h-5 w-5 text-accent" />
                <AlertTitle className="text-accent">Sign In Required</AlertTitle>
                <AlertDescription>
                Please sign in to view and manage your Mechas. Your creations are saved to your account.
                </AlertDescription>
            </Alert>
        </div>
     )
  }

  return (
    <div className="space-y-8">
      <PageTitle
        title="My Mechas Hangar"
        subtitle="Manage your collection of powerful Mecha Soul Bots. View details, assign pilots, and prepare for battle."
        icon={<Bot size={36} />}
        actions={
            <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/forge">
                    <PlusCircle className="mr-2 h-5 w-5" /> Forge New Mecha
                </Link>
            </Button>
        }
      />
      
      {isP2PBannerVisible && (
        <div className="fixed bottom-28 right-4 md:bottom-8 md:right-8 w-auto max-w-sm z-40 animate-slide-up-fade-in">
             <Alert variant="default" className="bg-gradient-to-br from-primary/20 to-accent/20 backdrop-blur-lg border border-primary/40 text-foreground shadow-2xl">
                 <Handshake className="h-5 w-5 text-primary" />
                 <AlertTitle className="font-headline text-lg text-primary">New: P2P Trading!</AlertTitle>
                 <AlertDescription>
                    You can now make direct trade offers to other players! Visit the{' '}
                    <Link href="/trades" className="font-bold underline hover:text-accent">Trades</Link>
                    {' '}page to start bartering.
                 </AlertDescription>
                 <button onClick={dismissP2PBanner} className="absolute top-2 right-2 text-muted-foreground hover:text-foreground">
                    <X size={16} />
                 </button>
             </Alert>
        </div>
      )}

      {!isOnline && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>You are currently offline</AlertTitle>
          <AlertDescription>
            Hangar data may be loaded from a local cache and might be outdated.
          </AlertDescription>
        </Alert>
      )}
      
      <div className="flex flex-col md:flex-row gap-4 p-4 rounded-lg bg-card/50 border border-border/50">
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
          <Input placeholder="Search by name..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10"/>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full md:w-auto">
          <Select value={rarityFilter} onValueChange={setRarityFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Rarity" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Rarities</SelectItem>
              {MECHA_RARITIES.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={mintedFilter} onValueChange={setMintedFilter}>
            <SelectTrigger><SelectValue placeholder="Filter by Mint Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Minted">Minted</SelectItem>
              <SelectItem value="Not Minted">Not Minted</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger><SelectValue placeholder="Sort By" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt_desc">Newest First</SelectItem>
              <SelectItem value="marketValue_desc">Highest Value</SelectItem>
              <SelectItem value="marketValue_asc">Lowest Value</SelectItem>
              <SelectItem value="rarity_desc">Rarest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>


      {isLoading ? (
         <div className="flex justify-center items-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
         </div>
      ) : filteredAndSortedMechas.length === 0 ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">{allMechas.length === 0 ? 'Hangar Empty' : 'No Mechas Match Filters'}</AlertTitle>
          <AlertDescription>
             {allMechas.length === 0 
              ? <>You don't have any Mechas yet. Visit the <Link href="/forge" className="font-semibold underline hover:text-accent-foreground">Mecha Forge</Link> to create your first bot!</>
              : "Try adjusting your search or filter criteria to find what you're looking for."
            }
          </AlertDescription>
        </Alert>
      ) : (
        <>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredAndSortedMechas.map((mecha) => (
            <MechaCard
              key={mecha.id}
              mecha={mecha}
              onViewDetails={viewMechaDetails}
              onScrap={handleScrapClick}
              onSell={handleSellClick}
            />
          ))}
        </div>
         {hasMore && (
              <div className="text-center mt-8">
                  <Button onClick={() => loadMechas(true)} disabled={isLoadingMore}>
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
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}

      {mechaToSell && (
          <SellMechaModal 
              isOpen={isSellModalOpen}
              onOpenChange={setIsSellModalOpen}
              mecha={mechaToSell}
              onListingUpdate={() => handleListingUpdate(mechaToSell.id, true)}
          />
      )}

      <AlertDialog open={isScrapConfirmOpen} onOpenChange={setIsScrapConfirmOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to scrap {mechaToScrap?.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your Mecha. You will receive 30% of its market value (<span className="font-bold text-foreground">{mechaToScrap ? Math.floor(mechaToScrap.marketValue * 0.3) : 0} VSD Lite</span>) in return.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel disabled={isScrapping}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmScrap} disabled={isScrapping} className="bg-destructive hover:bg-destructive/90">
                    {isScrapping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                    Confirm Scrap
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
