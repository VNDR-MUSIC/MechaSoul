
"use client";

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { History, Loader2, Video, AlertTriangle, PlayCircle, Bot, User } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, type Timestamp } from 'firebase/firestore';
import type { BattleReplay } from '@/lib/types';
import { formatDistanceToNow, parseISO } from 'date-fns';
import Image from 'next/image';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { Button } from '@/components/ui/button';

const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';
const REPLAYS_LIMIT = 50;

const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
};

export default function ReplaysPage() {
  const [replays, setReplays] = useState<BattleReplay[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!db) {
      setError("Database connection not available.");
      setIsLoading(false);
      return;
    }

    const replaysQuery = query(
      collection(db, BATTLE_REPLAYS_COLLECTION_NAME),
      orderBy("battleTimestamp", "desc"),
      limit(REPLAYS_LIMIT)
    );

    const unsubscribe = onSnapshot(replaysQuery, (querySnapshot) => {
      const fetchedReplays = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          ...data,
          replayId: doc.id,
          battleTimestamp: toDate(data.battleTimestamp),
        } as BattleReplay;
      });
      setReplays(fetchedReplays);
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching replays:", err);
      setError("Could not load battle replays.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const StatusBadge = ({ status }: { status: BattleReplay['videoGenerationStatus'] }) => {
    switch (status) {
      case 'pending': return <Badge variant="outline" className="text-yellow-400 border-yellow-500/50">Pending</Badge>;
      case 'processing': return <Badge variant="outline" className="text-blue-400 border-blue-500/50 animate-pulse">Processing</Badge>;
      case 'complete': return <Badge variant="default" className="bg-green-600/80 hover:bg-green-600 text-white">Complete</Badge>;
      case 'failed': return <Badge variant="destructive">Failed</Badge>;
      default: return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      <PageTitle 
        title="Public Battle Replays"
        subtitle="Review the outcomes of recent battles across the HyperForge arena."
        icon={<History size={36} />}
      />

      <Card>
        <CardHeader>
          <CardTitle>Recent Engagements</CardTitle>
          <CardDescription>This log shows the most recent battles and their generated video replays (when available).</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="flex justify-center items-center py-20 text-destructive">
               <AlertTriangle className="h-8 w-8 mr-4" />
               <p>{error}</p>
            </div>
          ) : replays.length === 0 ? (
             <div className="flex justify-center items-center py-20 text-muted-foreground">
               <History className="h-8 w-8 mr-4" />
               <p>No battle replays have been recorded yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Combatants</TableHead>
                  <TableHead className="text-center">Result</TableHead>
                  <TableHead className="text-center hidden md:table-cell">Video Status</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {replays.map(replay => (
                  <TableRow key={replay.replayId}>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                           <div className="relative w-10 h-12 rounded-md overflow-hidden border border-blue-500/50">
                                {replay.playerMechaImageUrl ? <Image src={replay.playerMechaImageUrl} alt={replay.playerMechaName} fill style={{objectFit:"cover"}} sizes="40px" /> : <ImagePlaceholder iconType="bot" />}
                            </div>
                           <span className="font-medium text-blue-300">{replay.playerMechaName}</span>
                        </div>
                        <span className="text-muted-foreground font-bold">vs</span>
                         <div className="flex items-center gap-2">
                           <span className="font-medium text-red-300">{replay.opponentMechaName}</span>
                           <div className="relative w-10 h-12 rounded-md overflow-hidden border border-red-500/50">
                                {replay.opponentMechaImageUrl ? <Image src={replay.opponentMechaImageUrl} alt={replay.opponentMechaName} fill style={{objectFit:"cover"}} sizes="40px" /> : <ImagePlaceholder iconType="bot" />}
                            </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                        <Badge variant={replay.result === 'Victory' ? 'default' : replay.result === 'Defeat' ? 'destructive' : 'secondary'} className={replay.result === 'Victory' ? 'bg-green-600' : ''}>
                          {replay.result}
                        </Badge>
                    </TableCell>
                     <TableCell className="text-center hidden md:table-cell">
                        {replay.videoUrl ? (
                            <Button asChild variant="outline" size="sm">
                                <a href={replay.videoUrl} target="_blank" rel="noopener noreferrer">
                                    <PlayCircle className="mr-2 h-4 w-4"/> Watch
                                </a>
                            </Button>
                        ) : (
                            <StatusBadge status={replay.videoGenerationStatus} />
                        )}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-xs">
                        {replay.battleTimestamp ? formatDistanceToNow(parseISO(replay.battleTimestamp as string), { addSuffix: true }) : 'N/A'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
