
"use client";

import type { LeaderboardEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Crown, Trophy } from 'lucide-react';
import { ImagePlaceholder } from './ImagePlaceholder';

interface TopLeaderboardCardProps {
  entries: LeaderboardEntry[];
}

export function TopLeaderboardCard({ entries }: TopLeaderboardCardProps) {
  if (!entries || entries.length === 0) {
    return null;
  }

  return (
    <Card className="bg-card/80 backdrop-blur-sm hover:shadow-accent/20 hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="font-headline text-2xl md:text-3xl flex items-center">
          <Trophy className="mr-3 h-7 w-7 text-primary" />
          Leaderboard Spotlight
        </CardTitle>
        <CardDescription>Top 3 Pilots this season based on total Mecha Market Value.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.slice(0, 3).map((entry, index) => {
          const shouldUsePlaceholder = !entry.playerAvatar || entry.playerAvatar.includes('placehold.co');
          return (
            <div key={entry.rank} className="flex items-center justify-between p-3 rounded-md hover:bg-muted/20 transition-colors">
              <div className="flex items-center gap-3">
                <span className={`font-bold text-lg w-6 text-center ${index === 0 ? 'text-yellow-400' : index === 1 ? 'text-gray-400' : 'text-yellow-600'}`}>
                  {entry.rank}
                </span>
                <Avatar className="h-10 w-10 border-2 border-primary/50">
                  {shouldUsePlaceholder ? (
                     <AvatarFallback>{entry.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                  ) : (
                    <AvatarImage src={entry.playerAvatar!} alt={entry.playerName} data-ai-hint="avatar pilot" />
                  )}
                  <AvatarFallback>{entry.playerName.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{entry.playerName}</p>
                  <p className="text-xs text-muted-foreground">Top Mecha: {entry.mechaName}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-primary">{entry.points.toLocaleString()} VSD</p>
                {index === 0 && <Crown size={18} className="inline-block ml-1 text-yellow-400" />}
              </div>
            </div>
          );
        })}
        <div className="pt-2 text-center">
          <Button asChild variant="outline" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
            <Link href="/championship">View Full Leaderboard</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
