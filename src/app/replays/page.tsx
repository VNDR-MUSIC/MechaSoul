
"use client";

import { useState, useEffect, useTransition } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { History, Loader2, Video, AlertTriangle, PlayCircle, Bot, User, Wand2, Coins, Crown } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import type { BattleReplay } from '@/lib/types';
import { formatDistanceToNow, parseISO } from 'date-fns';
import Image from 'next/image';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { createBattleAnimation } from '@/lib/actions';
import { logRevenueEvent } from '@/lib/revenue-actions';

const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';
const REPLAYS_LIMIT = 50;
const ANIMATION_COST = 10; // VSD Lite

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
  const [isAnimating, startAnimationTransition] = useTransition();
  const [animatingReplayId, setAnimatingReplayId] = useState<string | null>(null);

  const { user, vsdLiteBalance, spendVsdLite } = useAuth();
  const { toast } = useToast();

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

  const handleAnimateBattle = async (replay: BattleReplay) => {
    if (!user) {
        toast({ variant: "destructive", title: "Authentication Required", description: "You must be logged in to animate a battle." });
        return;
    }
    if (vsdLiteBalance < ANIMATION_COST) {
        toast({ variant: "destructive", title: "Insufficient Funds", description: `You need ${ANIMATION_COST} VSD Lite to generate an animation.` });
        return;
    }
    if (!replay.playerMechaImageUrl || !replay.opponentMechaImageUrl) {
        toast({ variant: "destructive", title: "Missing Assets", description: "Cannot animate this battle as one or both Mecha images are missing." });
        return;
    }
    
    setAnimatingReplayId(replay.replayId);
    startAnimationTransition(async () => {
        try {
            const spent = await spendVsdLite(ANIMATION_COST);
            if (!spent) {
                throw new Error("VSD Lite transaction failed.");
            }
            
            await logRevenueEvent({
                userId: user.uid,
                eventType: 'battle_animation',
                amount: ANIMATION_COST,
                details: `Replay ID: ${replay.replayId}`,
            });
            
            const replayDocRef = doc(db, BATTLE_REPLAYS_COLLECTION_NAME, replay.replayId);
            await updateDoc(replayDocRef, { videoGenerationStatus: 'processing', videoGenerationRequested: true });

            toast({ title: "Animation Queued", description: "The AI is now generating your battle video. This may take a minute or two." });

            // This is fire-and-forget on the client. A backend trigger would handle the rest.
            // For this project, we'll call the server action directly.
            const result = await createBattleAnimation({
                playerMechaName: replay.playerMechaName,
                playerMechaImageUrl: replay.playerMechaImageUrl,
                opponentMechaName: replay.opponentMechaName,
                opponentMechaImageUrl: replay.opponentMechaImageUrl,
                battleResult: replay.result,
            });

            await updateDoc(replayDocRef, { videoUrl: result.videoUrl, videoGenerationStatus: 'complete' });
            
        } catch (err) {
            console.error("Error generating battle animation:", err);
            toast({ variant: "destructive", title: "Animation Failed", description: (err as Error).message });
            const replayDocRef = doc(db, BATTLE_REPLAYS_COLLECTION_NAME, replay.replayId);
            await updateDoc(replayDocRef, { videoGenerationStatus: 'failed' });
        } finally {
            setAnimatingReplayId(null);
        }
    });
  };

  const StatusDisplay = ({ replay }: { replay: BattleReplay }) => {
    if (replay.videoUrl) {
      return (
        <Button asChild variant="outline" size="sm">
          <a href={replay.videoUrl} target="_blank" rel="noopener noreferrer">
            <PlayCircle className="mr-2 h-4 w-4"/> Watch
          </a>
        </Button>
      );
    }

    if (isAnimating && animatingReplayId === replay.replayId) {
        return <Badge variant="outline" className="text-blue-400 border-blue-500/50 animate-pulse"><Loader2 className="mr-1 h-3 w-3 animate-spin" /> Processing</Badge>;
    }

    switch (replay.videoGenerationStatus) {
      case 'processing':
        return <Badge variant="outline" className="text-blue-400 border-blue-500/50 animate-pulse"><Loader2 className="mr-1 h-3 w-3 animate-spin" /> Processing</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      case 'pending':
      default:
        return (
          <Button onClick={() => handleAnimateBattle(replay)} variant="outline" size="sm" className="text-white border-white/50 hover:bg-white/10 hover:text-white">
             <Wand2 className="mr-2 h-4 w-4" /> Animate ({ANIMATION_COST}
             <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="inline-block h-4 w-4 relative -top-px mx-1" data-ai-hint="token currency"/>
             )
          </Button>
        );
    }
  };
  
  const WinnerDisplay = ({ replay }: { replay: BattleReplay }) => {
    if (replay.result === 'Draw') {
      return <Badge variant="secondary">Draw</Badge>;
    }
    const winnerName = replay.result === 'Victory' ? replay.playerMechaName : replay.opponentMechaName;
    const isPlayerWinner = replay.result === 'Victory';
    
    return (
        <div className="flex items-center gap-1.5 justify-center">
            <Crown className={`h-4 w-4 ${isPlayerWinner ? 'text-blue-400' : 'text-red-400'}`} />
            <span className={`font-semibold truncate ${isPlayerWinner ? 'text-blue-300' : 'text-red-300'}`}>{winnerName}</span>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageTitle 
        title="Public Battle Replays"
        subtitle="Review recent battle outcomes. Pay VSD Lite to generate a cinematic AI animation of the fight."
        icon={<History size={36} />}
      />

      <Card className="bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur-sm border border-primary/20">
        <CardHeader>
          <CardTitle>Recent Engagements</CardTitle>
          <CardDescription>This log shows the most recent battles. You can generate a video replay for any battle.</CardDescription>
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
                  <TableHead className="text-center">Winner</TableHead>
                  <TableHead className="text-center hidden md:table-cell">Animation</TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {replays.map(replay => (
                  <TableRow key={replay.replayId}>
                    <TableCell>
                      <div className="flex items-center gap-2 sm:gap-4">
                        <div className="flex items-center gap-2">
                           <div className="relative w-10 h-12 rounded-md overflow-hidden border border-blue-500/50 flex-shrink-0">
                                {replay.playerMechaImageUrl ? <Image src={replay.playerMechaImageUrl} alt={replay.playerMechaName} fill style={{objectFit:"cover"}} sizes="40px" /> : <ImagePlaceholder iconType="bot" />}
                            </div>
                           <span className="font-medium text-blue-300 hidden sm:inline truncate max-w-[150px]">{replay.playerMechaName}</span>
                        </div>
                        <span className="text-muted-foreground font-bold text-xs">vs</span>
                         <div className="flex items-center gap-2">
                           <span className="font-medium text-red-300 hidden sm:inline truncate max-w-[150px]">{replay.opponentMechaName}</span>
                           <div className="relative w-10 h-12 rounded-md overflow-hidden border border-red-500/50 flex-shrink-0">
                                {replay.opponentMechaImageUrl ? <Image src={replay.opponentMechaImageUrl} alt={replay.opponentMechaName} fill style={{objectFit:"cover"}} sizes="40px" /> : <ImagePlaceholder iconType="bot" />}
                            </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                        <WinnerDisplay replay={replay} />
                    </TableCell>
                     <TableCell className="text-center hidden md:table-cell">
                        <StatusDisplay replay={replay} />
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
