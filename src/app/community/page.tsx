
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { useAuth } from '@/contexts/AuthContext';
import type { UserProfileData, Mecha, LeaderboardEntry, MarketplaceListing } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Users, User, Info, AlertTriangle, ChevronLeft, ChevronRight, Bot, BarChart, List, LayoutGrid, Trophy, Sparkles, CandlestickChart, Handshake } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { toDate } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDistanceToNow, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { getLeaderboardData } from '../championship/actions';
import { MechaCard } from '@/components/game/MechaCard';
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from '@/components/ui/carousel';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const MARKETPLACE_COLLECTION = 'mechasoulv1p_db_marketplace_listings';
const ITEMS_PER_PAGE = 12;

interface EnrichedUserProfile extends UserProfileData {
    mechaCount: number;
    totalMarketValue: number;
    rank?: number;
    tier?: LeaderboardEntry['tier'];
}


export default function CommunityPage() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState<EnrichedUserProfile[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [customMechas, setCustomMechas] = useState<Mecha[]>([]);
  const [recentListings, setRecentListings] = useState<MarketplaceListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('rank_asc');
  const isOnline = useNetworkStatus();

  const fetchAllUsersAndData = useCallback(async () => {
    if (!db) return;
    setIsLoading(true);
    try {
        const usersQuery = query(collection(db, USER_PROFILES_COLLECTION));
        const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME));
        const recentListingsQuery = query(collection(db, MARKETPLACE_COLLECTION), where("status", "==", "active"), orderBy("listedAt", "desc"), limit(5));

        const [usersSnapshot, leaderboardData, mechasSnapshot, recentListingsSnapshot] = await Promise.all([
            getDocs(usersQuery),
            getLeaderboardData(),
            getDocs(mechasQuery),
            getDocs(recentListingsQuery),
        ]);
      
        const usersList = usersSnapshot.docs.map(doc => ({ ...doc.data() as UserProfileData, createdAt: toDate(doc.data().createdAt) }));
        const allMechas = mechasSnapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as Mecha));
        
        // Aggregate mecha data for all users
        const mechaStatsByUser = allMechas.reduce((acc, mecha) => {
            if(mecha.userId) {
                if (!acc[mecha.userId]) {
                    acc[mecha.userId] = { count: 0, value: 0 };
                }
                acc[mecha.userId].count++;
                acc[mecha.userId].value += mecha.marketValue || 0;
            }
            return acc;
        }, {} as Record<string, { count: number, value: number }>);

        const leaderboardMap = new Map<string, LeaderboardEntry>(leaderboardData.map(entry => [entry.playerId, entry]));
      
        // Enrich user data with aggregated stats and rank
        const enrichedUsers = usersList.map(u => {
            const leaderboardEntry = leaderboardMap.get(u.uid);
            const userMechaStats = mechaStatsByUser[u.uid] || { count: 0, value: 0 };
            return {
                ...u,
                mechaCount: userMechaStats.count,
                totalMarketValue: userMechaStats.value,
                rank: leaderboardEntry?.rank,
                tier: leaderboardEntry?.tier,
            };
        });
      
        // Filter for custom mechas from the already fetched mecha list
        const customMechasData = allMechas
            .filter(m => m.forgeMethod === 'custom')
            .sort((a,b) => (b.createdAt && a.createdAt) ? new Date(b.createdAt as string).getTime() - new Date(a.createdAt as string).getTime() : 0)
            .slice(0, 10);
        
        const recentListingsData = recentListingsSnapshot.docs.map(doc => ({listingId: doc.id, ...doc.data()} as MarketplaceListing));
      
        setAllUsers(enrichedUsers);
        setLeaderboard(leaderboardData);
        setCustomMechas(customMechasData);
        setRecentListings(recentListingsData);

    } catch (error) {
      console.error("Error fetching user list:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllUsersAndData();
  }, [fetchAllUsersAndData]);

  const filteredAndSortedUsers = useMemo(() => {
    let users = allUsers;
    if (searchTerm) {
        users = allUsers.filter(u => 
        u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    const [sortKey, sortDir] = sortBy.split('_');
    users.sort((a, b) => {
        let valA: any, valB: any;

        if (sortKey === 'createdAt') {
            valA = a.createdAt ? new Date(a.createdAt as string).getTime() : 0;
            valB = b.createdAt ? new Date(b.createdAt as string).getTime() : 0;
        } else if (sortKey === 'displayName') {
            valA = a.displayName?.toLowerCase() || '';
            valB = b.displayName?.toLowerCase() || '';
        } else {
            valA = (a as any)[sortKey] || (sortKey === 'rank' ? Infinity : 0);
            valB = (b as any)[sortKey] || (sortKey === 'rank' ? Infinity : 0);
        }
        
        if (sortDir === 'desc') {
            return valA < valB ? 1 : -1;
        } else {
            return valA > valB ? 1 : -1;
        }
    });


    return users;
  }, [searchTerm, allUsers, sortBy]);
  
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedUsers, currentPage]);
  
  const totalPages = Math.ceil(filteredAndSortedUsers.length / ITEMS_PER_PAGE);
  const topThree = leaderboard.slice(0, 3);
  
  const tierColorMap: { [key: string]: string } = {
      'Bronze': 'text-yellow-600',
      'Silver': 'text-gray-400',
      'Gold': 'text-yellow-400',
      'Platinum': 'text-blue-400',
      'Oni Class': 'text-red-500',
  };

  return (
    <div className="space-y-12">
      <PageTitle
        title="Community Hub"
        subtitle={`Explore the HyperForge Protocol universe. Connect, trade, and compete.`}
        icon={<Users size={36} />}
      />
      
      {!isOnline && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>You are currently offline</AlertTitle>
          <AlertDescription>
            Community data cannot be loaded while you are offline.
          </AlertDescription>
        </Alert>
      )}

      {/* Hall of Fame */}
      <section>
          <h2 className="font-headline text-3xl text-center mb-6 flex items-center justify-center gap-3 text-primary"><Trophy size={28}/> Hall of Fame</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {topThree.map((player, index) => (
                  <Card key={player.playerId} className={cn(
                      "bg-card/70 backdrop-blur-md border-2",
                      index === 0 && 'border-yellow-400/80 shadow-yellow-400/20 shadow-lg animate-pulse-border-gold',
                      index === 1 && 'border-gray-400/70',
                      index === 2 && 'border-yellow-700/70'
                  )}>
                      <CardContent className="p-4 text-center">
                          <Link href={`/profile/${player.playerId}`}>
                              <Avatar className="h-20 w-20 mx-auto border-4 border-primary/50 mb-3">
                                  <AvatarImage src={player.playerAvatar || undefined} alt={player.playerName} />
                                  <AvatarFallback>{player.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                              </Avatar>
                              <p className={cn("font-bold text-xl", tierColorMap[player.tier] || 'text-foreground')}>#{player.rank} {player.playerName}</p>
                              <p className="text-sm text-muted-foreground">{player.points.toLocaleString()} VSD</p>
                          </Link>
                      </CardContent>
                  </Card>
              ))}
          </div>
      </section>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Button asChild variant="outline" className="h-20 flex-col gap-1 text-base"><Link href="/championship"><Trophy size={20}/>Leaderboard</Link></Button>
          <Button asChild variant="outline" className="h-20 flex-col gap-1 text-base"><Link href="/order"><CandlestickChart size={20}/>Marketplace</Link></Button>
          <Button asChild variant="outline" className="h-20 flex-col gap-1 text-base"><Link href="/trades"><Handshake size={20}/>P2P Trades</Link></Button>
          <Button asChild variant="outline" className="h-20 flex-col gap-1 text-base"><Link href="/forge"><Sparkles size={20}/>The Forge</Link></Button>
      </div>

       {/* Custom Forge Showcase */}
      <section>
          <h2 className="font-headline text-3xl text-center mb-6 flex items-center justify-center gap-3 text-primary"><Sparkles size={28}/> Custom Forge Showcase</h2>
          <Carousel opts={{ align: "start", loop: customMechas.length > 5, }} className="w-full">
              <CarouselContent>
                  {customMechas.map((mecha) => (
                      <CarouselItem key={mecha.id} className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
                          <MechaCard mecha={mecha} className="h-full" />
                      </CarouselItem>
                  ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
          </Carousel>
      </section>
      
      {/* Recent Marketplace Listings */}
      <section>
          <h2 className="font-headline text-3xl text-center mb-6 flex items-center justify-center gap-3 text-primary"><CandlestickChart size={28}/> Fresh on the Market</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {recentListings.map(listing => {
                // Transform listing to a Mecha-like object for the card
                const mechaForCard: Mecha = {
                    id: listing.mechaId,
                    name: listing.mechaName,
                    imageUrl: listing.mechaImageUrl || null,
                    rarity: listing.mechaRarity,
                    coreClass: listing.mechaCoreClass,
                    marketValue: listing.price, // Use listing price as market value for display
                    userId: listing.sellerUid,
                    // Add other required Mecha properties with default/dummy values
                    description: '',
                    stats: { power: 0, armor: 0, speed: 0, syncRate: 0, luck: 0 },
                    qrCodeUrl: '',
                    pilots: [],
                    pilotIds: [],
                };
                return <MechaCard key={listing.listingId} mecha={mechaForCard} />;
              })}
          </div>
      </section>


      {/* Player Directory */}
      <section>
        <h2 className="font-headline text-3xl text-center mb-6 flex items-center justify-center gap-3 text-primary"><Users size={28}/> Pilot Directory</h2>
          <div className="flex flex-col md:flex-row gap-4 p-4 rounded-lg bg-card/50 border border-border/50">
            <div className="relative flex-grow">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
              <Input
                placeholder="Search by pilot name or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-10"
                disabled={!isOnline || isLoading}
              />
            </div>
             <div className="flex items-center gap-2">
                <Select value={sortBy} onValueChange={setSortBy} disabled={!isOnline || isLoading}>
                    <SelectTrigger className="w-full sm:w-[180px]"><SelectValue placeholder="Sort By..." /></SelectTrigger>
                    <SelectContent>
                    <SelectItem value="rank_asc">Rank</SelectItem>
                    <SelectItem value="totalMarketValue_desc">Hangar Value (High-Low)</SelectItem>
                    <SelectItem value="totalMarketValue_asc">Hangar Value (Low-High)</SelectItem>
                    <SelectItem value="createdAt_desc">Newest Pilots</SelectItem>
                    <SelectItem value="createdAt_asc">Oldest Pilots</SelectItem>
                    <SelectItem value="displayName_asc">Name (A-Z)</SelectItem>
                    </SelectContent>
                </Select>
                <div className="flex items-center rounded-md bg-muted p-1">
                    <Button variant={viewMode === 'grid' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('grid')} className="h-8 w-8 p-0" data-state={viewMode === 'grid' ? 'active' : 'inactive'}><LayoutGrid className="h-4 w-4" /></Button>
                    <Button variant={viewMode === 'list' ? 'default' : 'ghost'} size="sm" onClick={() => setViewMode('list')} className="h-8 w-8 p-0" data-state={viewMode === 'list' ? 'active' : 'inactive'}><List className="h-4 w-4" /></Button>
                </div>
             </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : paginatedUsers.length === 0 ? (
            <Card className="bg-card/70 backdrop-blur-md mt-4">
              <CardContent className="p-6 text-center">
                <Info className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                <p className="text-lg font-semibold text-foreground">No Pilots Found</p>
                <p className="text-muted-foreground mt-1">
                    {searchTerm ? "No pilots match your search criteria." : "There are no other pilots in the directory yet."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="mt-4">
                {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {paginatedUsers.map(pilot => (
                            <Card key={pilot.uid} className="bg-card/70 backdrop-blur-md text-center hover:shadow-primary/30 transition-shadow flex flex-col relative overflow-hidden animate-pulse-border-gold">
                            {pilot.rank && (
                                <div className="absolute top-2 right-2 bg-black/50 text-white font-bold text-sm px-2 py-0.5 rounded-full flex items-center gap-1 backdrop-blur-sm">
                                    <Trophy size={12} className={cn(tierColorMap[pilot.tier || ''] || 'text-foreground')}/> #{pilot.rank}
                                </div>
                            )}
                            <CardContent className="p-4 flex flex-col items-center justify-start flex-grow">
                                <Avatar className="h-20 w-20 border-4 border-primary/50 mb-3 mt-4">
                                <AvatarImage src={pilot.photoURL || undefined} alt={pilot.displayName || 'Pilot'} />
                                <AvatarFallback className="text-2xl">
                                    {pilot.displayName?.substring(0, 2).toUpperCase() || <User />}
                                </AvatarFallback>
                                </Avatar>
                                <p className="font-semibold text-lg text-foreground truncate w-full">{pilot.displayName}</p>
                                <p className="text-xs text-muted-foreground truncate w-full">{pilot.email}</p>
                                
                                <div className="mt-3 text-xs text-muted-foreground space-y-1 w-full text-left border-t pt-2">
                                    <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><Bot size={14}/>Total Mechas:</span> <span className="font-semibold text-foreground">{pilot.mechaCount || 0}</span></div>
                                    <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><BarChart size={14}/>Total Value:</span> <span className="font-semibold text-foreground">{(pilot.totalMarketValue || 0).toLocaleString()} VSD</span></div>
                                </div>

                            </CardContent>
                             <div className="p-4 pt-0">
                                <Button asChild variant="outline" size="sm" className="w-full">
                                <Link href={`/profile/${pilot.uid}`}>View Profile</Link>
                                </Button>
                            </div>
                            </Card>
                        ))}
                    </div>
                ) : (
                     <div className="rounded-lg border bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur-sm overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px] text-center">Rank</TableHead>
                                    <TableHead>Pilot</TableHead>
                                    <TableHead className="text-right hidden sm:table-cell">Total Value</TableHead>
                                    <TableHead className="text-right hidden lg:table-cell">Joined</TableHead>
                                    <TableHead className="text-right">Action</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {paginatedUsers.map(pilot => (
                                    <TableRow key={pilot.uid}>
                                        <TableCell className="text-center font-bold">{pilot.rank ? `#${pilot.rank}` : '-'}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10 border-2 border-primary/50">
                                                    <AvatarImage src={pilot.photoURL || undefined} alt={pilot.displayName || 'Pilot'} />
                                                    <AvatarFallback>{pilot.displayName?.substring(0, 2).toUpperCase() || <User />}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium text-foreground truncate">{pilot.displayName}</p>
                                                    <p className="text-xs text-muted-foreground truncate">{pilot.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right font-medium hidden sm:table-cell">{(pilot.totalMarketValue || 0).toLocaleString()} VSD</TableCell>
                                        <TableCell className="text-right text-xs text-muted-foreground hidden lg:table-cell">
                                            {pilot.createdAt ? formatDistanceToNow(parseISO(pilot.createdAt as string), { addSuffix: true }) : 'N/A'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button asChild variant="outline" size="sm"><Link href={`/profile/${pilot.uid}`}>View</Link></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                     </div>
                )}
                
                <div className="flex items-center justify-end space-x-2 py-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                    >
                        <ChevronLeft className="h-4 w-4 mr-1"/> Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        Page {currentPage} of {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                    >
                        Next <ChevronRight className="h-4 w-4 ml-1"/>
                    </Button>
                </div>
            </div>
          )}
      </section>
    </div>
  );
}
