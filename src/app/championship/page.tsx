
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Leaderboard } from '@/components/game/Leaderboard';
import { Trophy, ShieldCheck, BarChart, Award, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { getLeaderboardData } from './actions';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { MechaCard } from '@/components/game/MechaCard';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { LeaderboardEntry } from '@/lib/types';
import { useState, useEffect } from 'react';


const championshipInfo = [
  {
    icon: <Trophy className="h-8 w-8 text-yellow-400" />,
    title: "Forge Wars Champion",
    description: "Every 6 months, the top player is crowned Forge Champion, receiving an exclusive engraved Metal Mecha Card and eternal glory.",
    tooltip: "The ultimate prize for the #1 ranked player at the end of a season."
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-blue-400" />,
    title: "Tiered Ranking System",
    description: "Battle your way from Bronze to the coveted Oni Class. Each tier unlocks new bragging rights and potential rewards.",
    tooltip: "Your tier is determined by your total Mecha market value. Higher tiers signify a more valuable collection."
  },
  {
    icon: <BarChart className="h-8 w-8 text-green-400" />,
    title: "Live Leaderboard",
    description: "Track your progress and scout your rivals on the global leaderboard, updated in real-time with every ranked battle.",
    tooltip: "The leaderboard ranking is based on the cumulative market value of all Mechas owned by a player."
  }
];

const PodiumCard = ({ entry, rank }: { entry: LeaderboardEntry; rank: '1st' | '2nd' | '3rd' }) => {
  const rankColors = {
    '1st': 'border-yellow-400/80 bg-yellow-400/10 shadow-[0_0_30px_5px] shadow-yellow-400/50',
    '2nd': 'border-gray-400/80 bg-gray-400/10 shadow-gray-400/30',
    '3rd': 'border-yellow-700/80 bg-yellow-700/10 shadow-yellow-800/30',
  };
  const rankTextColors = {
    '1st': 'text-yellow-400 text-3xl',
    '2nd': 'text-gray-300 text-xl',
    '3rd': 'text-yellow-700 text-xl',
  };

  if (!entry.topMecha) {
    return null; // Don't render if there's no mecha data
  }

  return (
    <div className={cn(
      "flex flex-col items-center gap-4 relative",
      rank === '1st' && 'md:-mt-12 z-10',
      rank === '2nd' && 'md:mt-4',
      rank === '3rd' && 'md:mt-4'
    )}>
      <div className="flex items-center gap-2">
        <Avatar className="h-12 w-12 border-2 border-primary/50">
          <AvatarImage src={entry.playerAvatar || `https://placehold.co/48x48.png`} alt={entry.playerName} className="pointer-events-none" data-ai-hint="avatar person" />
          <AvatarFallback>{entry.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <p className={cn("font-bold", rankTextColors[rank])}>#{entry.rank} {entry.playerName}</p>
          <p className="text-sm text-muted-foreground">{entry.points.toLocaleString()} Points</p>
        </div>
      </div>
      <div className={cn("w-[280px] border-4 rounded-xl shadow-2xl", rankColors[rank])}>
        <MechaCard mecha={entry.topMecha} className="border-none shadow-none" />
      </div>
    </div>
  );
};

export default function ChampionshipPage() {
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      try {
        const data = await getLeaderboardData();
        setLeaderboardEntries(data);
      } catch (error) {
        console.error("Failed to load leaderboard data:", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const topThree = leaderboardEntries.slice(0, 3);
  const [first, second, third] = [
    topThree.find(e => e.rank === 1),
    topThree.find(e => e.rank === 2),
    topThree.find(e => e.rank === 3),
  ];

  if (isLoading) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <p className="mt-4 text-xl text-muted-foreground">Loading Championship Board...</p>
        </div>
    );
  }

  return (
    <div className="space-y-10">
      <PageTitle 
        title="Championship Board" 
        subtitle="Witness the legends of the HyperForge Protocol. Track rankings and aim for the top."
        icon={<Trophy size={36} />}
      />
      
      {topThree.length >= 1 && (
        <section className="mb-16">
          <h2 className="font-headline text-3xl font-semibold text-center mb-8 text-primary flex items-center justify-center gap-3">
             <Award size={32} /> Champions Podium
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 items-end gap-8">
            <div className="md:order-2">
              {first && <PodiumCard entry={first} rank="1st" />}
            </div>
            <div className="md:order-1">
              {second && <PodiumCard entry={second} rank="2nd" />}
            </div>
            <div className="md:order-3">
              {third && <PodiumCard entry={third} rank="3rd" />}
            </div>
          </div>
        </section>
      )}


      <TooltipProvider>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
          {championshipInfo.map(info => (
            <Tooltip key={info.title}>
              <TooltipTrigger asChild>
                <Card className="bg-card/70 backdrop-blur-md cursor-help">
                  <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                    {info.icon}
                    <CardTitle className="font-headline text-xl">{info.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-sm text-muted-foreground">{info.description}</CardDescription>
                  </CardContent>
                </Card>
              </TooltipTrigger>
              <TooltipContent>
                <p>{info.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </TooltipProvider>
      
      <Leaderboard entries={leaderboardEntries} />

      <Card className="mt-12 bg-card/70 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Path to Glory</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The Championship is a testament to skill, strategy, and dedication. Forge powerful Mechas, battle to increase their market value, and climb the ladder. Special events and tournaments offer additional opportunities to earn exclusive rewards. Only the most formidable pilots will reach the Oni Class and contend for the title of Forge Champion.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

      