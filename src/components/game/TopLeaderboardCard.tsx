
"use client";

import type { LeaderboardEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Crown, Trophy } from 'lucide-react';

interface TopLeaderboardCardProps {
  entries: LeaderboardEntry[];
}

export function TopLeaderboardCard({ entries }: TopLeaderboardCardProps) {
  if (!entries || entries.length === 0) {
    return null; // Return null if there are no entries to display
  }

  return (
    <Card className="bg-gradient-to-br from-primary to-accent text-primary-foreground transition-shadow duration-300">
      <CardHeader className="text-center">
        <CardTitle className="font-headline text-2xl md:text-3xl flex items-center justify-center">
          <Trophy className="mr-3 h-7 w-7" />
          Leaderboard Spotlight
        </CardTitle>
        <CardDescription className="text-primary-foreground/80">Top 3 Pilots this season based on total Mecha Market Value.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.slice(0, 3).map((entry, index) => {
          const shouldUsePlaceholder = !entry.playerAvatar || entry.playerAvatar.includes('placehold.co');
          return (
            <div key={entry.rank} className="flex items-center justify-between p-3 rounded-md hover:bg-white/10 transition-colors">
              <div className="flex items-center gap-3">
                <span className={`font-bold text-lg w-6 text-center ${index === 0 ? 'text-yellow-300' : index === 1 ? 'text-gray-300' : 'text-yellow-600/80'}`}>
                  {entry.rank}
                </span>
                <Avatar className="h-10 w-10 border-2 border-white/50">
                  {shouldUsePlaceholder ? (
                     <AvatarFallback>{entry.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                  ) : (
                    <AvatarImage src={entry.playerAvatar!} alt={entry.playerName} className="pointer-events-none" data-ai-hint="avatar pilot" />
                  )}
                  <AvatarFallback>{entry.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className="font-medium text-white">{entry.playerName}</p>
                  <p className="text-xs text-white/70">Top Mecha: {entry.mechaName}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-white">{entry.points.toLocaleString()} VSD</p>
                {index === 0 && <Crown size={18} className="inline-block ml-1 text-yellow-300" />}
              </div>
            </div>
          );
        })}
        <div className="pt-2 text-center">
          <Button asChild variant="outline" className="border-white/50 text-white bg-transparent hover:bg-white/10">
            <Link href="/championship">View Full Leaderboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
