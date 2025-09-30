
"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getUserPublicProfile } from './actions';
import type { UserProfileData, Mecha, Pilot, BattleRecord, LeaderboardEntry } from '@/lib/types';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, AlertTriangle, User, Bot, BarChart, Users, Star, MessageSquare, Swords, Trophy, ShieldHalf, GitCommit, History as HistoryIcon } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { getLeaderboardData } from '@/app/championship/actions';
import { cn } from '@/lib/utils';

const tierColorMap: { [key: string]: string } = {
  'Bronze': 'bg-yellow-700/70 border-yellow-600',
  'Silver': 'bg-gray-500/70 border-gray-400',
  'Gold': 'bg-yellow-500/70 border-yellow-400 text-yellow-950',
  'Platinum': 'bg-blue-600/70 border-blue-500',
  'Oni Class': 'bg-red-700/70 border-red-600',
}

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.userId as string;

  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [mechas, setMechas] = useState<Mecha[]>([]);
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [leaderboardEntry, setLeaderboardEntry] = useState<LeaderboardEntry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [selectedPilot, setSelectedPilot] = useState<Pilot | null>(null);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);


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
        const [{ profileData, mechasData, pilotsData }, leaderboardData] = await Promise.all([
          getUserPublicProfile(userId),
          getLeaderboardData()
        ]);
        
        if (!profileData) {
          setError("This user profile could not be found.");
        } else {
          setProfile(profileData);
          setMechas(mechasData);
          setPilots(pilotsData);
          const userRank = leaderboardData.find(e => e.playerId === userId) || null;
          setLeaderboardEntry(userRank);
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
    setIsMechaSheetOpen(true);
  };
   const viewPilotDetails = (pilot: Pilot) => {
    setSelectedPilot(pilot);
    setIsPilotSheetOpen(true);
  };
  
  const handleChallengeMecha = (mecha: Mecha) => {
    router.push(`/battle?challengeMechaId=${mecha.id}`);
  };

  const handleMechaSheetChange = (isOpen: boolean) => {
    setIsMechaSheetOpen(isOpen);
    if (!isOpen) setSelectedMecha(null);
  };
  
  const handlePilotSheetChange = (isOpen: boolean) => {
    setIsPilotSheetOpen(isOpen);
    if (!isOpen) setSelectedPilot(null);
  };


  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Pilot Profile...</p>
      </div>
    );
  }
  
  const allBattleHistory = mechas.flatMap(m => m.battleHistory || []);
  const totalBattles = allBattleHistory.length;
  const wins = allBattleHistory.filter(r => r.result === 'Victory').length;
  const losses = allBattleHistory.filter(r => r.result === 'Defeat').length;
  const draws = totalBattles - wins - losses;
  const winRate = totalBattles > 0 ? ((wins / totalBattles) * 100).toFixed(1) : "0.0";
  const totalMarketValue = leaderboardEntry?.points || 0;
  const recentBattles = allBattleHistory.sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime()).slice(0, 5);


  return (
    <div className="space-y-8">
      {error ? (
        <div className="text-center">
            <PageTitle title="Error" icon={<AlertTriangle className="text-destructive" />} />
            <p className="text-muted-foreground">{error}</p>
        </div>
      ) : !profile ? (
        <div className="text-center">
            <PageTitle title="Profile Not Found" icon={<User className="text-muted-foreground" />} />
            <p className="text-muted-foreground">The requested user profile does not exist.</p>
        </div>
      ) : (
        <>
            <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative">
                    <Avatar className="h-24 w-24 border-4 border-primary shadow-lg">
                    <AvatarImage src={profile.photoURL || undefined} alt={profile.displayName || 'User'} />
                    <AvatarFallback className="text-3xl">{profile.displayName?.substring(0, 2).toUpperCase()}</AvatarFallback>
                    </Avatar>
                     {leaderboardEntry && (
                         <div className="absolute -bottom-2 -right-2 bg-primary text-primary-foreground font-bold text-sm px-2.5 py-1 rounded-full flex items-center gap-1 border-2 border-background shadow-md">
                            <Trophy size={14}/> #{leaderboardEntry.rank}
                        </div>
                    )}
                </div>
                <div>
                <h1 className="font-headline text-4xl font-bold text-foreground">{profile.displayName}</h1>
                <p className="text-md text-muted-foreground">
                    Joined {profile.createdAt ? formatDistanceToNow(new Date(profile.createdAt as string), { addSuffix: true }) : 'recently'}
                </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {leaderboardEntry && (
                   <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Championship</CardTitle>
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">Rank #{leaderboardEntry.rank}</div>
                         <p className={cn("text-xs font-bold w-fit px-2 py-0.5 rounded-full mt-1", tierColorMap[leaderboardEntry.tier])}>{leaderboardEntry.tier}</p>
                    </CardContent>
                </Card>
                )}
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Pilot Roster</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{pilots.length}</div>
                        <p className="text-xs text-muted-foreground">recruited pilots</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Total Hangar Value</CardTitle>
                        <BarChart className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalMarketValue.toLocaleString()} VSD</div>
                        <p className="text-xs text-muted-foreground">from {mechas.length} public Mechas</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Combat Record</CardTitle>
                        <Swords className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalBattles} <span className="text-base font-normal">Battles</span></div>
                        <p className="text-xs text-muted-foreground">{wins}W / {losses}L / {draws}D ({winRate}%)</p>
                    </CardContent>
                </Card>
            </div>
            
            <Tabs defaultValue="mechas" className="w-full">
                <TabsList>
                    <TabsTrigger value="mechas" data-tab-color="blue"><Bot className="mr-2 h-4 w-4" /> Public Hangar ({mechas.length})</TabsTrigger>
                     <TabsTrigger value="pilots" data-tab-color="purple"><Users className="mr-2 h-4 w-4" /> Pilot Roster ({pilots.length})</TabsTrigger>
                    <TabsTrigger value="activity" data-tab-color="green"><HistoryIcon className="mr-2 h-4 w-4" /> Recent Activity</TabsTrigger>
                </TabsList>
                <TabsContent value="mechas" data-content-for="blue">
                    {mechas.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {mechas.map(mecha => (
                        <MechaCard key={mecha.id} mecha={mecha} onViewDetails={viewMechaDetails} onChallenge={handleChallengeMecha} />
                        ))}
                    </div>
                    ) : (
                    <div className="text-center py-12 border border-dashed rounded-lg">
                        <p className="text-muted-foreground">This pilot has not made any of their Mechas public.</p>
                    </div>
                    )}
                </TabsContent>
                <TabsContent value="pilots" data-content-for="purple">
                    {pilots.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {pilots.map(pilot => (
                            <PilotCard key={pilot.id} pilot={pilot} onViewDetails={viewPilotDetails} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 border border-dashed rounded-lg">
                            <p className="text-muted-foreground">This pilot has not recruited any pilots yet.</p>
                        </div>
                    )}
                </TabsContent>
                <TabsContent value="activity" data-content-for="green">
                    {recentBattles.length > 0 ? (
                        <Card>
                            <CardHeader><CardTitle>Recent Battle Log</CardTitle></CardHeader>
                            <CardContent>
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Outcome</TableHead>
                                            <TableHead>Mecha</TableHead>
                                            <TableHead>Opponent</TableHead>
                                            <TableHead className="text-right">Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {recentBattles.map((record: BattleRecord) => (
                                            <TableRow key={record.id}>
                                                <TableCell>
                                                    <span className={`font-semibold ${record.result === 'Victory' ? 'text-green-400' : record.result === 'Defeat' ? 'text-red-400' : 'text-yellow-400'}`}>{record.result}</span>
                                                </TableCell>
                                                <TableCell>
                                                    <Link href={`/mechas/${record.mechaId}`} className="hover:underline hover:text-primary">{record.mechaName}</Link>
                                                </TableCell>
                                                <TableCell>
                                                    {record.opponentId && !record.opponentId.startsWith('SENTINEL-') ? (
                                                        <Link href={`/mechas/${record.opponentId}`} className="hover:underline hover:text-primary">{record.opponentName}</Link>
                                                    ) : (
                                                        record.opponentName
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right text-xs text-muted-foreground">{formatDistanceToNow(parseISO(record.date), { addSuffix: true })}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    ) : (
                         <div className="text-center py-12 border border-dashed rounded-lg">
                            <p className="text-muted-foreground">No recent battle activity to display.</p>
                        </div>
                    )}
                </TabsContent>
            </Tabs>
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
