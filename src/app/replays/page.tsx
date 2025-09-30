
"use client";

import { useState, useEffect, useTransition } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History as HistoryIcon, Loader2, Video, AlertTriangle, PlayCircle, Bot, User, Wand2, Coins, Crown, Fingerprint, Swords, RefreshCw } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc, startAfter } from 'firebase/firestore';
import type { BattleReplay } from '@/lib/types';
import { formatDistanceToNow, parseISO } from 'date-fns';
import Image from 'next/image';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { createBattleAnimation } from '@/lib/actions';
import { logRevenueEvent } from '@/lib/revenue-actions';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';
const PAGE_SIZE = 10;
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
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [lastVisible, setLastVisible] = useState<any>(null);
  const [hasMore, setHasMore] = useState(true);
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

    const loadInitialReplays = () => {
        setIsLoading(true);
        const replaysQuery = query(
        collection(db, BATTLE_REPLAYS_COLLECTION_NAME),
        orderBy("battleTimestamp", "desc"),
        limit(PAGE_SIZE)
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
          setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
          setHasMore(querySnapshot.docs.length === PAGE_SIZE);
          setIsLoading(false);
        }, (err) => {
          console.error("Error fetching replays:", err);
          setError("Could not load battle replays.");
          setIsLoading(false);
        });
        return unsubscribe;
    };
    
    const unsubscribe = loadInitialReplays();
    return () => unsubscribe && unsubscribe();
  }, []);

  const loadMoreReplays = async () => {
    if (!db || !hasMore || isLoadingMore) return;
    
    setIsLoadingMore(true);
    const replaysQuery = query(
        collection(db, BATTLE_REPLAYS_COLLECTION_NAME),
        orderBy("battleTimestamp", "desc"),
        startAfter(lastVisible),
        limit(PAGE_SIZE)
    );

    try {
        const querySnapshot = await getDocs(replaysQuery);
        const fetchedReplays = querySnapshot.docs.map(doc => {
            const data = doc.data();
            return {
            ...data,
            replayId: doc.id,
            battleTimestamp: toDate(data.battleTimestamp),
            } as BattleReplay;
        });

        setReplays(prev => [...prev, ...fetchedReplays]);
        setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
        setHasMore(querySnapshot.docs.length === PAGE_SIZE);
    } catch (err) {
        console.error("Error fetching more replays:", err);
        setError("Could not load more replays.");
    } finally {
        setIsLoadingMore(false);
    }
  };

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
        const replayDocRef = doc(db, BATTLE_REPLAYS_COLLECTION_NAME, replay.replayId);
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
            
            await updateDoc(replayDocRef, { videoGenerationStatus: 'processing' });

            toast({ title: "Animation Queued", description: "The AI is now generating your battle video. This may take a minute or two." });

            const result = await createBattleAnimation({
                playerMechaName: replay.playerMechaName,
                playerMechaImageUrl: replay.playerMechaImageUrl!, 
                opponentMechaName: replay.opponentMechaName,
                opponentMechaImageUrl: replay.opponentMechaImageUrl!,
                battleResult: replay.result,
            });

            await updateDoc(replayDocRef, { videoUrl: result.videoUrl, videoGenerationStatus: 'complete' });
            
            toast({ title: "Animation Complete!", description: "Video is now ready to watch." });

        } catch (err) {
            console.error("Error generating battle animation:", err);
            toast({ variant: "destructive", title: "Animation Failed", description: (err as Error).message });
            await updateDoc(replayDocRef, { videoGenerationStatus: 'failed' });
        } finally {
            setAnimatingReplayId(null);
        }
    });
  };

  const StatusDisplay = ({ replay }: { replay: BattleReplay }) => {
    if (replay.videoUrl) {
      return (
        <Button asChild variant="outline" size="lg">
          <a href={replay.videoUrl} target="_blank" rel="noopener noreferrer">
            <PlayCircle className="mr-2 h-5 w-5"/> Watch
          </a>
        </Button>
      );
    }
    
    if (isAnimating && animatingReplayId === replay.replayId) {
        return <Badge variant="outline" className="text-blue-400 border-blue-500/50 animate-pulse text-lg py-2 px-4"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing</Badge>;
    }
    
    switch (replay.videoGenerationStatus) {
      case 'processing':
        return <Badge variant="outline" className="text-blue-400 border-blue-500/50 animate-pulse text-lg py-2 px-4"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing</Badge>;
      case 'failed':
        return (
            <Button onClick={(e) => { e.stopPropagation(); handleAnimateBattle(replay); }} variant="destructive" size="lg" disabled={!user}>
                <RefreshCw className="mr-2 h-5 w-5" /> Regenerate
            </Button>
        );
      case 'pending':
      default:
        return (
          <Button onClick={(e) => { e.stopPropagation(); handleAnimateBattle(replay); }} variant="outline" size="lg" className="text-white border-white/50 hover:bg-white/10 hover:text-white text-md" disabled={!user}>
             <Wand2 className="mr-2 h-5 w-5" /> Animate {ANIMATION_COST}
             <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="inline-block h-5 w-5 relative -top-px mx-1" data-ai-hint="token currency"/>
          </Button>
        );
    }
  };
  
  const WinnerDisplay = ({ replay }: { replay: BattleReplay }) => {
    if (replay.result === 'Draw') {
      return <Badge variant="secondary" className="text-lg py-2 px-4">Draw</Badge>;
    }
    const winnerName = replay.result === 'Victory' ? replay.playerMechaName : replay.opponentMechaName;
    
    return (
        <div className="flex items-center gap-2 justify-center">
            <Crown className="h-8 w-8 text-yellow-400 animate-pulse" />
            <span className="font-bold truncate text-2xl text-yellow-300 animate-text-glow">{winnerName}</span>
        </div>
    );
  }

  const BattleDetails = ({ replay }: { replay: BattleReplay }) => {
    let battleDescription = "A standard engagement occurred.";
    if (replay.opponentMechaId?.startsWith('SENTINEL-') || replay.opponentMechaId?.startsWith('LEGACY-')) {
        battleDescription = `${replay.playerMechaName} engaged in a practice simulation against the HyperForge Sentinel, ${replay.opponentMechaName}.`;
    } else {
        battleDescription = `A challenge was issued between ${replay.playerMechaName} and ${replay.opponentMechaName}.`;
    }
    
    return (
      <div className="space-y-3 text-sm text-muted-foreground">
        <p className="italic">{battleDescription}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs pt-2 border-t border-border/50">
            <div className="flex items-center gap-1"><Fingerprint size={12} /> <span className="font-medium text-foreground/80 mr-1">Player Mecha ID:</span> <span className="font-mono truncate">{replay.playerMechaId}</span></div>
            <div className="flex items-center gap-1"><Fingerprint size={12} /> <span className="font-medium text-foreground/80 mr-1">Opponent Mecha ID:</span> <span className="font-mono truncate">{replay.opponentMechaId}</span></div>
            <div className="flex items-center gap-1"><HistoryIcon size={12} /> <span className="font-medium text-foreground/80 mr-1">Replay ID:</span> <span className="font-mono truncate">{replay.replayId}</span></div>
            {replay.userId && <div className="flex items-center gap-1"><User size={12} /> <span className="font-medium text-foreground/80 mr-1">Challenger:</span> <span className="font-mono truncate">{replay.userId}</span></div>}
        </div>
      </div>
    );
  };


  return (
    <div className="space-y-8">
      <PageTitle 
        title="Public Battle Replays"
        subtitle="Review recent battle outcomes. Any logged-in user can pay VSD Lite to generate a public cinematic AI animation of any fight."
        icon={<HistoryIcon size={36} />}
      />

      <Card className="bg-gradient-to-br from-primary/10 to-accent/10 backdrop-blur-sm border border-primary/20">
        <CardHeader>
          <CardTitle>Recent Engagements</CardTitle>
          <CardDescription>This log shows the most recent battles. You can generate a video replay for any battle.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center items-center py-20 min-h-[300px]">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="flex justify-center items-center py-20 text-destructive min-h-[300px]">
               <AlertTriangle className="h-8 w-8 mr-4" />
               <p>{error}</p>
            </div>
          ) : replays.length === 0 ? (
             <div className="flex justify-center items-center py-20 text-muted-foreground min-h-[300px]">
               <HistoryIcon className="h-8 w-8 mr-4" />
               <p>No battle replays have been recorded yet.</p>
            </div>
          ) : (
            <>
             <Accordion type="single" collapsible className="w-full space-y-4">
              {replays.map(replay => (
                <AccordionItem key={replay.replayId} value={replay.replayId} className="bg-card/50 backdrop-blur-sm rounded-lg border-b-0">
                  <div className="p-4 flex flex-col md:flex-row items-center gap-4 w-full rounded-lg hover:bg-muted/50 data-[state=open]:bg-muted/50 data-[state=open]:rounded-b-none">
                    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] md:grid-cols-[auto_1fr_auto] items-center gap-4 w-full flex-grow">
                          <div className="flex justify-center items-center gap-4">
                              <div className="flex flex-col items-center gap-2">
                                <div className="relative w-24 h-32 rounded-lg overflow-hidden border-2 border-blue-500/70 shadow-lg">
                                  {replay.playerMechaImageUrl ? <Image src={replay.playerMechaImageUrl} alt={replay.playerMechaName} fill style={{objectFit:"cover"}} sizes="96px" /> : <ImagePlaceholder iconType="bot" />}
                                </div>
                                <span className="font-medium text-blue-300 text-center text-sm truncate max-w-[150px]">{replay.playerMechaName}</span>
                              </div>
                              <Swords className="h-8 w-8 text-muted-foreground" />
                              <div className="flex flex-col items-center gap-2">
                                <div className="relative w-24 h-32 rounded-lg overflow-hidden border-2 border-red-500/70 shadow-lg">
                                  {replay.opponentMechaImageUrl ? <Image src={replay.opponentMechaImageUrl} alt={replay.opponentMechaName} fill style={{objectFit:"cover"}} sizes="96px" /> : <ImagePlaceholder iconType="bot" />}
                                </div>
                                <span className="font-medium text-red-300 text-center text-sm truncate max-w-[150px]">{replay.opponentMechaName}</span>
                              </div>
                          </div>
                          <div className="flex flex-col items-center justify-center gap-2 text-center">
                            <WinnerDisplay replay={replay} />
                            <p className="text-muted-foreground text-sm">
                                {replay.battleTimestamp ? formatDistanceToNow(parseISO(replay.battleTimestamp as string), { addSuffix: true }) : 'N/A'}
                            </p>
                          </div>
                          <AccordionTrigger className="p-0 hover:no-underline flex-shrink-0 md:ml-auto" />
                      </div>
                    <div className="flex-shrink-0 flex items-center justify-center md:justify-end gap-x-4">
                        <StatusDisplay replay={replay} />
                    </div>
                  </div>
                  <AccordionContent className="pt-4 mt-0 p-4 border-t border-border/50 rounded-b-lg bg-muted/20">
                    <BattleDetails replay={replay} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
             {hasMore && (
                <div className="text-center mt-8">
                    <Button onClick={loadMoreReplays} disabled={isLoadingMore}>
                        {isLoadingMore ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Load More Replays
                    </Button>
                </div>
            )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
