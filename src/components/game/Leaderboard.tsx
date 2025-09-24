
"use client";

import type { LeaderboardEntry } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Crown, Shield, Star, TrendingUp, ListChecks } from 'lucide-react'; // Added ListChecks for empty state
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { useState } from 'react';
import Link from 'next/link';


interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

const tierInfo = [
    { name: 'Oni Class', points: '1,000+', icon: <Crown size={20} className="text-red-500" />, color: 'bg-red-700/70 border-red-600', description: 'The pinnacle of achievement. Reserved for the most elite and valuable hangars.' },
    { name: 'Platinum', points: '500 - 999', icon: <Shield size={20} className="text-blue-400" />, color: 'bg-blue-600/70 border-blue-500', description: 'A legendary pilot with a formidable collection of Mechas.' },
    { name: 'Gold', points: '250 - 499', icon: <Star size={20} className="text-yellow-400" />, color: 'bg-yellow-500/70 border-yellow-400 text-yellow-950', description: 'A veteran player with a high-value hangar.' },
    { name: 'Silver', points: '100 - 249', icon: <Star size={20} className="text-gray-400" />, color: 'bg-gray-500/70 border-gray-400', description: 'An accomplished pilot with a respectable collection.' },
    { name: 'Bronze', points: '0 - 99', icon: <Star size={20} className="text-yellow-600" />, color: 'bg-yellow-700/70 border-yellow-600', description: 'A rising star beginning their journey in the HyperForge.' },
];

const tierIconMap: { [key: string]: React.ReactNode } = {
  'Bronze': <Star size={16} className="text-yellow-600" />,
  'Silver': <Star size={16} className="text-gray-400" />,
  'Gold': <Star size={16} className="text-yellow-400" />,
  'Platinum': <Shield size={16} className="text-blue-400" />,
  'Oni Class': <Crown size={16} className="text-red-500" />,
};

const tierColorMap: { [key: string]: string } = {
  'Bronze': 'bg-yellow-700/70 border-yellow-600',
  'Silver': 'bg-gray-500/70 border-gray-400',
  'Gold': 'bg-yellow-500/70 border-yellow-400 text-yellow-950',
  'Platinum': 'bg-blue-600/70 border-blue-500',
  'Oni Class': 'bg-red-700/70 border-red-600',
}

const TierExplanationDialog = () => (
    <DialogContent>
        <DialogHeader>
            <DialogTitle className="font-headline text-2xl text-primary">Championship Tiers</DialogTitle>
            <DialogDescription>
                Your tier is determined by the total Market Value of all Mechas you own. Climb the ranks to prove your worth!
            </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-4">
            {tierInfo.map((tier) => (
                <div key={tier.name} className="flex items-start gap-4">
                    <div className="p-2 bg-muted rounded-md">{tier.icon}</div>
                    <div>
                        <h4 className="font-semibold text-foreground">{tier.name}</h4>
                        <p className="text-sm text-muted-foreground"><span className="font-semibold">{tier.points} Points</span> - {tier.description}</p>
                    </div>
                </div>
            ))}
        </div>
    </DialogContent>
);


export function Leaderboard({ entries }: LeaderboardProps) {
  if (!entries || entries.length === 0) {
    return (
      <Card className="bg-card/70 backdrop-blur-md">
        <CardContent className="p-6 text-center">
          <ListChecks className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg font-semibold text-foreground">Leaderboard Awaiting Combatants</p>
          <p className="text-muted-foreground mt-2">
            The leaderboard is currently empty. Engage in battles to make your mark and climb the ranks!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Dialog>
    <div className="rounded-lg border bg-card/80 backdrop-blur-sm shadow-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-muted/10">
            <TableHead className="w-[80px] text-center font-headline text-sm">Rank</TableHead>
            <TableHead className="font-headline text-sm">Player</TableHead>
            <TableHead className="font-headline text-sm hidden md:table-cell">Top Mecha</TableHead>
            <TableHead className="text-center font-headline text-sm">Tier</TableHead>
            <TableHead className="text-right font-headline text-sm">Points</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.rank} className="hover:bg-muted/20 transition-colors duration-150">
              <TableCell className="text-center font-bold text-lg">
                {entry.rank === 1 && <Crown size={20} className="mx-auto text-yellow-400" />}
                {entry.rank === 2 && <span className="text-gray-400">{entry.rank}</span>}
                {entry.rank === 3 && <span className="text-yellow-600">{entry.rank}</span>}
                {entry.rank > 3 && entry.rank}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 border-2 border-primary/50">
                    <AvatarImage src={entry.playerAvatar || `https://placehold.co/40x40.png`} alt={entry.playerName} data-ai-hint="avatar person" />
                    <AvatarFallback>{entry.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <Link href={`/profile/${entry.playerId}`} className="font-medium text-foreground hover:underline hover:text-primary transition-colors">
                      {entry.playerName}
                    </Link>
                    <p className="text-xs text-muted-foreground md:hidden">{entry.mechaName}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden md:table-cell text-muted-foreground">{entry.mechaName}</TableCell>
              <TableCell className="text-center">
                <DialogTrigger asChild>
                    <Badge variant="outline" className={`text-xs ${tierColorMap[entry.tier] || 'bg-gray-700/70 border-gray-600'} text-foreground/90 cursor-pointer hover:ring-2 hover:ring-primary/50`}>
                    {tierIconMap[entry.tier]}
                    <span className="ml-1.5">{entry.tier}</span>
                    </Badge>
                </DialogTrigger>
              </TableCell>
              <TableCell className="text-right font-semibold text-primary">
                {entry.points.toLocaleString()}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    <TierExplanationDialog />
    </Dialog>
  );
}
