

"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { useAuth } from '@/contexts/AuthContext';
import type { UserProfileData, Mecha, LeaderboardEntry } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Users, User, Info, AlertTriangle, ChevronLeft, ChevronRight, Bot, BarChart, List, LayoutGrid, Trophy } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { toDate } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDistanceToNow, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { getLeaderboardData } from '../championship/actions';


const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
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
      // Fetch users and leaderboard data in parallel
      const usersQuery = query(collection(db, USER_PROFILES_COLLECTION));
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME));
      
      const [usersSnapshot, leaderboardData, mechasSnapshot] = await Promise.all([
          getDocs(usersQuery),
          getLeaderboardData(),
          getDocs(mechasQuery),
      ]);
      
      const usersList = usersSnapshot.docs.map(doc => ({ ...doc.data() as UserProfileData, createdAt: toDate(doc.data().createdAt) }));
      const allMechas = mechasSnapshot.docs.map(doc => doc.data() as Mecha);

      const mechaCounts = allMechas.reduce((acc, mecha) => {
        if(mecha.userId) {
            acc[mecha.userId] = (acc[mecha.userId] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      const leaderboardMap = new Map<string, LeaderboardEntry>(leaderboardData.map(entry => [entry.playerId, entry]));
      
      const enrichedUsers = usersList.map(u => {
          const leaderboardEntry = leaderboardMap.get(u.uid);
          return {
              ...u,
              mechaCount: mechaCounts[u.uid] || 0,
              totalMarketValue: leaderboardEntry?.points || 0,
              rank: leaderboardEntry?.rank,
              tier: leaderboardEntry?.tier,
          };
      });
      
      setAllUsers(enrichedUsers);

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

  return (
    <div className="space-y-8">
      <PageTitle
        title="Community Directory"
        subtitle={`Browse and search for friends and rivals in the HyperForge Protocol. (${filteredAndSortedUsers.length} pilots found)`}
        icon={<Users size={36} />}
      />
      
      {!isOnline && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>You are currently offline</AlertTitle>
          <AlertDescription>
            The pilot directory cannot be loaded while you are offline.
          </AlertDescription>
        </Alert>
      )}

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
        <Card className="bg-card/70 backdrop-blur-md">
          <CardContent className="p-6 text-center">
            <Info className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-lg font-semibold text-foreground">No Pilots Found</p>
            <p className="text-muted-foreground mt-1">
                {searchTerm ? "No pilots match your search criteria." : "There are no other pilots in the directory yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
            {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {paginatedUsers.map(pilot => (
                        <Card key={pilot.uid} className="bg-card/70 backdrop-blur-md text-center hover:shadow-primary/30 transition-shadow flex flex-col relative overflow-hidden">
                        {pilot.rank && (
                            <div className="absolute top-2 left-2 bg-primary/20 text-primary font-bold text-sm px-2 py-0.5 rounded-full flex items-center gap-1">
                                <Trophy size={12}/> #{pilot.rank}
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
        </>
      )}
    </div>
  );
}
