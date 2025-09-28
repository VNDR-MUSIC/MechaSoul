
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { useAuth } from '@/contexts/AuthContext';
import type { UserProfileData } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query } from 'firebase/firestore';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Users, User, Info, AlertTriangle } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

const USER_PROFILES_COLLECTION = 'mechasoulv1p_db_user_profiles';

export default function FindPilotsPage() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState<UserProfileData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const isOnline = useNetworkStatus();

  const fetchAllUsers = useCallback(async () => {
    if (!db) return;
    setIsLoading(true);
    try {
      const usersQuery = query(collection(db, USER_PROFILES_COLLECTION));
      const usersSnapshot = await getDocs(usersQuery);
      const usersList = usersSnapshot.docs.map(doc => doc.data() as UserProfileData);
      setAllUsers(usersList);
    } catch (error) {
      console.error("Error fetching user list:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllUsers();
  }, [fetchAllUsers]);

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return allUsers;
    return allUsers.filter(u => 
      u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, allUsers]);

  return (
    <div className="space-y-8">
      <PageTitle
        title="Find a Pilot"
        subtitle="Search for friends and rivals in the HyperForge Protocol."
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
          disabled={!isOnline}
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : filteredUsers.length === 0 ? (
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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredUsers.map(pilot => (
            <Card key={pilot.uid} className="bg-card/70 backdrop-blur-md text-center hover:shadow-primary/30 transition-shadow">
              <CardContent className="p-6 flex flex-col items-center justify-center">
                <Avatar className="h-20 w-20 border-4 border-primary/50 mb-4">
                  <AvatarImage src={pilot.photoURL || undefined} alt={pilot.displayName || 'Pilot'} />
                  <AvatarFallback className="text-2xl">
                    {pilot.displayName?.substring(0, 2).toUpperCase() || <User />}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold text-lg text-foreground truncate">{pilot.displayName}</p>
                <p className="text-sm text-muted-foreground truncate">{pilot.email}</p>
                <Button asChild variant="outline" size="sm" className="mt-4 w-full">
                  <Link href={`/profile/${pilot.uid}`}>View Profile</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
