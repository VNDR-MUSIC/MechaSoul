

"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { useAuth } from '@/contexts/AuthContext';
import type { UserProfileData, Mecha } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Users, User, Info, AlertTriangle, ChevronLeft, ChevronRight, Bot, BarChart } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { toDate } from '@/lib/utils';


const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const ITEMS_PER_PAGE = 12;

interface EnrichedUserProfile extends UserProfileData {
    mechaCount?: number;
    totalMarketValue?: number;
}


export default function CommunityPage() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState<EnrichedUserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const isOnline = useNetworkStatus();

  const fetchAllUsersAndMechas = useCallback(async () => {
    if (!db) return;
    setIsLoading(true);
    try {
      // Fetch all users
      const usersQuery = query(collection(db, USER_PROFILES_COLLECTION));
      const usersSnapshot = await getDocs(usersQuery);
      const usersList = usersSnapshot.docs.map(doc => ({ ...doc.data() as UserProfileData, createdAt: toDate(doc.data().createdAt) }));

      // Fetch all PUBLIC mechas to aggregate data
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), where('isPublic', '==', true));
      const mechasSnapshot = await getDocs(mechasQuery);
      const allPublicMechas = mechasSnapshot.docs.map(doc => doc.data() as Mecha);

      // Create a map of user stats based on public mechas
      const userStats = new Map<string, { mechaCount: number; totalMarketValue: number }>();
      allPublicMechas.forEach(mecha => {
          if(mecha.userId) {
              const stats = userStats.get(mecha.userId) || { mechaCount: 0, totalMarketValue: 0 };
              stats.mechaCount += 1;
              stats.totalMarketValue += mecha.marketValue || 0;
              userStats.set(mecha.userId, stats);
          }
      });
      
      // Enrich user data with stats from their public mechas
      const enrichedUsers = usersList.map(u => ({
          ...u,
          mechaCount: userStats.get(u.uid)?.mechaCount || 0,
          totalMarketValue: userStats.get(u.uid)?.totalMarketValue || 0,
      }));
      
      // Sort by total market value by default
      enrichedUsers.sort((a, b) => (b.totalMarketValue || 0) - (a.totalMarketValue || 0));

      setAllUsers(enrichedUsers);

    } catch (error) {
      console.error("Error fetching user list:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllUsersAndMechas();
  }, [fetchAllUsersAndMechas]);

  const filteredUsers = useMemo(() => {
    let users = allUsers;
    if (searchTerm) {
        users = allUsers.filter(u => 
        u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return users;
  }, [searchTerm, allUsers]);
  
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);
  
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

  return (
    <div className="space-y-8">
      <PageTitle
        title="Community Directory"
        subtitle={`Browse and search for friends and rivals in the HyperForge Protocol. (${filteredUsers.length} pilots found)`}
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

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
        <Input
          placeholder="Search by pilot name or email..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-10"
          disabled={!isOnline || isLoading}
        />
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
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {paginatedUsers.map(pilot => (
                <Card key={pilot.uid} className="bg-card/70 backdrop-blur-md text-center hover:shadow-primary/30 transition-shadow flex flex-col">
                <CardContent className="p-4 flex flex-col items-center justify-start flex-grow">
                    <Avatar className="h-20 w-20 border-4 border-primary/50 mb-3">
                    <AvatarImage src={pilot.photoURL || undefined} alt={pilot.displayName || 'Pilot'} />
                    <AvatarFallback className="text-2xl">
                        {pilot.displayName?.substring(0, 2).toUpperCase() || <User />}
                    </AvatarFallback>
                    </Avatar>
                    <p className="font-semibold text-lg text-foreground truncate w-full">{pilot.displayName}</p>
                    <p className="text-xs text-muted-foreground truncate w-full">{pilot.email}</p>
                    
                    <div className="mt-3 text-xs text-muted-foreground space-y-1 w-full text-left border-t pt-2">
                        <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><Bot size={14}/>Public Mechas:</span> <span className="font-semibold text-foreground">{pilot.mechaCount || 0}</span></div>
                        <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><BarChart size={14}/>Public Value:</span> <span className="font-semibold text-foreground">{(pilot.totalMarketValue || 0).toLocaleString()} VSD</span></div>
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
