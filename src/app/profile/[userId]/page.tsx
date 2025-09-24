
"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { getUserPublicProfile } from './actions';
import type { UserProfileData, Mecha } from '@/lib/types';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, AlertTriangle, User, Bot, BarChart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.userId as string;

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [mechas, setMechas] = useState<Mecha[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  useEffect(() => {
    if (!userId) {
      setError("User ID not provided.");
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const { profileData, mechasData } = await getUserPublicProfile(userId);
        if (!profileData) {
          setError("This user profile could not be found.");
        } else {
          setProfile(profileData);
          setMechas(mechasData);
        }
      } catch (err: any) {
        setError(err.message || "An error occurred while fetching the profile.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };

  const handleSheetOpenChange = (isOpen: boolean) => {
    setIsSheetOpen(isOpen);
    if (!isOpen) {
      setSelectedMecha(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Pilot Profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center">
        <PageTitle title="Error" icon={<AlertTriangle className="text-destructive" />} />
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }
  
  if (!profile) {
    return (
      <div className="text-center">
        <PageTitle title="Profile Not Found" icon={<User className="text-muted-foreground" />} />
        <p className="text-muted-foreground">The requested user profile does not exist.</p>
      </div>
    );
  }
  
  const totalMarketValue = mechas.reduce((sum, mecha) => sum + (mecha.marketValue || 0), 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <Avatar className="h-24 w-24 border-4 border-primary shadow-lg">
          <AvatarImage src={profile.photoURL || undefined} alt={profile.displayName || 'User'} />
          <AvatarFallback className="text-3xl">{profile.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-headline text-4xl font-bold text-foreground">{profile.displayName}</h1>
          <p className="text-md text-muted-foreground">
            Joined {profile.createdAt ? formatDistanceToNow(new Date(profile.createdAt as string), { addSuffix: true }) : 'recently'}
          </p>
        </div>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Public Mecha Hangar</CardTitle>
                    <Bot className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{mechas.length}</div>
                    <p className="text-xs text-muted-foreground">publicly displayed Mechas</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Total Public Market Value</CardTitle>
                    <BarChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalMarketValue.toLocaleString()} VSD Lite</div>
                    <p className="text-xs text-muted-foreground">from public Mechas</p>
                </CardContent>
            </Card>
        </div>

      <div>
        <h2 className="font-headline text-2xl font-semibold mb-4">Public Hangar</h2>
        {mechas.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {mechas.map(mecha => (
              <MechaCard key={mecha.id} mecha={mecha} onViewDetails={viewMechaDetails} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed rounded-lg">
            <p className="text-muted-foreground">This pilot has not made any of their Mechas public.</p>
          </div>
        )}
      </div>

      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}
    </div>
  );
}
