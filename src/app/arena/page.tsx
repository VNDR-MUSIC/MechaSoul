
"use client";

import { useState, useEffect, useCallback, useMemo, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { Swords, Loader2, ChevronsUpDown, Wand2, PlayCircle, AlertTriangle, LogIn, History, Crown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import type { Mecha, ArenaBattleInput, BattleReplay } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { generateArenaBattle } from '@/ai/flows/arena-battle-flow';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { formatDistanceToNow, parseISO } from 'date-fns';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const BATTLE_REPLAYS_COLLECTION_NAME = 'mechasoulv1p_db_battle_replays';

const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
};


export default function ArenaPage() {
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const [isGenerating, startGenerationTransition] = useTransition();

  const [playerMecha, setPlayerMecha] = useState<Mecha | null>(null);
  const [opponentMecha, setOpponentMecha] = useState<Mecha | null>(null);
  const [ownedMechas, setOwnedMechas] = useState<Mecha[]>([]);
  
  const [isPlayerPopoverOpen, setIsPlayerPopoverOpen] = useState(false);
  const [isOpponentPopoverOpen, setIsOpponentPopoverOpen] = useState(false);

  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [recentReplays, setRecentReplays] = useState<BattleReplay[]>([]);
  const [isLoadingReplays, setIsLoadingReplays] = useState(true);


  useEffect(() => {
    if (!db) {
        setIsLoadingReplays(false);
        return;
    }
    const q = query(
      collection(db, BATTLE_REPLAYS_COLLECTION_NAME),
      orderBy("battleTimestamp", "desc"),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const replays = snapshot.docs.map(doc => ({
            ...doc.data(),
            replayId: doc.id,
            battleTimestamp: toDate(doc.data().battleTimestamp),
        } as BattleReplay));
        setRecentReplays(replays);
        setIsLoadingReplays(false);
    }, (error) => {
        console.error("Error fetching recent arena replays:", error);
        toast({ variant: "destructive", title: "Error", description: "Could not load recent replays. You may need to create a Firestore index."});
        setIsLoadingReplays(false);
    });
    
    return () => unsubscribe();
  }, [toast]);

  const fetchOwnedMechas = useCallback(async () => {
    if (!user || !db) {
        setOwnedMechas([]);
        return;
    }
    try {
        const q = query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const mechas = querySnapshot.docs.map(doc => ({id: doc.id, ...doc.data()} as Mecha));
        setOwnedMechas(mechas);
    } catch (error) {
        console.error("Failed to fetch owned mechas:", error);
        toast({ variant: "destructive", title: "Load Failed", description: "Could not fetch your Mechas." });
    }
  }, [user, toast]);

  useEffect(() => {
    if (user) {
        fetchOwnedMechas();
    }
  }, [user, fetchOwnedMechas]);

  const handleSelectMecha = (mecha: Mecha, type: 'player' | 'opponent') => {
    setGeneratedVideoUrl(null); // Clear video when selection changes
    if (type === 'player') {
        setPlayerMecha(mecha);
        setIsPlayerPopoverOpen(false);
        if (opponentMecha?.id === mecha.id) setOpponentMecha(null);
    } else {
        setOpponentMecha(mecha);
        setIsOpponentPopoverOpen(false);
        if (playerMecha?.id === mecha.id) setPlayerMecha(null);
    }
  };

  const handleGenerateBattle = () => {
    if (!playerMecha || !opponentMecha || !user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please select both of your Mechas and be logged in.'});
        return;
    }
    if (!playerMecha.imageUrl || !opponentMecha.imageUrl) {
        toast({ variant: 'destructive', title: 'Missing Image', description: 'Both Mechas must have an image to generate an animation.'});
        return;
    }
    setGeneratedVideoUrl(null);

    startGenerationTransition(async () => {
        const winner = Math.random() > 0.5 ? playerMecha : opponentMecha;
        toast({ title: "Animation Queued", description: `The AI is generating a battle where ${winner.name} is the victor. This can take a minute.` });

        let replayId = '';
        try {
            // 1. Create placeholder replay document
            const replayDocRef = await addDoc(collection(db, BATTLE_REPLAYS_COLLECTION_NAME), {
                playerMechaId: playerMecha.id,
                playerMechaName: playerMecha.name,
                playerMechaImageUrl: playerMecha.imageUrl,
                opponentMechaId: opponentMecha.id,
                opponentMechaName: opponentMecha.name,
                opponentMechaImageUrl: opponentMecha.imageUrl,
                result: winner.id === playerMecha.id ? 'Victory' : 'Defeat',
                battleTimestamp: serverTimestamp(),
                videoGenerationStatus: 'processing',
                userId: user.uid,
                isArenaMatch: true,
            });
            replayId = replayDocRef.id;

            // 2. Start and wait for the generation process
            const result = await generateArenaBattle({
                replayId: replayId,
                playerMechaName: playerMecha.name,
                playerMechaImageUrl: playerMecha.imageUrl!,
                opponentMechaName: opponentMecha.name,
                opponentMechaImageUrl: opponentMecha.imageUrl!,
                winnerName: winner.name,
            });

            // 3. Display the result
            setGeneratedVideoUrl(result.videoUrl);
            toast({ title: "Animation Complete!", description: `Battle video is ready to view.` });

        } catch (err) {
            toast({ variant: 'destructive', title: 'Animation Failed', description: (err as Error).message });
            if (replayId && db) {
                await updateDoc(doc(db, BATTLE_REPLAYS_COLLECTION_NAME, replayId), {
                    videoGenerationStatus: 'failed'
                });
            }
        }
    });
  };

  const MechaSelector = ({ type, selectedMecha, onSelect, popoverOpen, setPopoverOpen, disabledMechaId }: { type: 'player' | 'opponent', selectedMecha: Mecha | null, onSelect: (mecha: Mecha, type: 'player' | 'opponent') => void, popoverOpen: boolean, setPopoverOpen: (open: boolean) => void, disabledMechaId?: string | null }) => (
    <div className="flex flex-col items-center text-center w-full sm:w-2/5">
        <h3 className={`font-headline text-xl mb-2 ${type === 'player' ? 'text-blue-400' : 'text-red-400'}`}>{type === 'player' ? 'Your Mecha' : 'Opponent'}</h3>
        <Card className="w-full max-w-[250px] bg-card/50">
            <CardContent className="p-3">
                 <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2 bg-muted/30">
                    {selectedMecha?.imageUrl ? <Image src={selectedMecha.imageUrl} alt={selectedMecha.name} fill style={{objectFit:"cover"}} sizes="250px"/> : <ImagePlaceholder iconType="mecha" />}
                 </div>
                 <p className="font-semibold truncate">{selectedMecha?.name || 'Not Selected'}</p>
            </CardContent>
        </Card>
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" className="w-full max-w-[250px] justify-between mt-2" disabled={authLoading || ownedMechas.length === 0}>
                    {selectedMecha ? "Change Mecha" : "Select Mecha"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0">
                <Command>
                    <CommandInput placeholder="Search your Mechas..." />
                    <CommandList>
                        <CommandEmpty>No Mechas found.</CommandEmpty>
                        <CommandGroup>
                            {ownedMechas.map((mecha) => (
                                <CommandItem
                                    key={mecha.id}
                                    value={mecha.id}
                                    onSelect={() => onSelect(mecha, type)}
                                    disabled={mecha.id === disabledMechaId}
                                    className="flex items-center gap-2"
                                >
                                    <Image src={mecha.imageUrl || "https://placehold.co/32x32.png"} alt={mecha.name} width={24} height={24} className="rounded-sm"/>
                                    <span className="truncate">{mecha.name}</span>
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    </div>
  );
  
  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-8">
        <PageTitle title="Experimental Arena" subtitle="Log in to test instant battle animations." icon={<Swords size={36} />} />
        <Alert variant="default" className="border-accent/30 bg-accent/10">
            <LogIn className="h-5 w-5 text-accent" />
            <AlertTitle className="text-accent">Authentication Required</AlertTitle>
            <AlertDescription>Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to access the Arena.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageTitle title="Experimental Arena" subtitle="Select two of your Mechas and generate an instant battle animation." icon={<Swords size={36} />} />

      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
            <CardTitle className="font-headline text-2xl text-center">Prepare for Combat</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start justify-around gap-4">
                <MechaSelector type="player" selectedMecha={playerMecha} onSelect={handleSelectMecha} popoverOpen={isPlayerPopoverOpen} setPopoverOpen={setIsPlayerPopoverOpen} disabledMechaId={opponentMecha?.id} />
                <p className="text-4xl font-bold text-primary animate-pulse pt-24">VS</p>
                <MechaSelector type="opponent" selectedMecha={opponentMecha} onSelect={handleSelectMecha} popoverOpen={isOpponentPopoverOpen} setPopoverOpen={setIsOpponentPopoverOpen} disabledMechaId={playerMecha?.id} />
            </div>

            <div className="text-center pt-4">
                <Button onClick={handleGenerateBattle} size="lg" disabled={isGenerating || !playerMecha || !opponentMecha}>
                    {isGenerating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Wand2 className="mr-2 h-5 w-5" />}
                    Generate Battle Animation
                </Button>
            </div>
        </CardContent>
      </Card>

      {(isGenerating || generatedVideoUrl) && (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl text-center">Generation Result</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
                <div className="w-full max-w-lg aspect-video bg-muted rounded-lg flex flex-col items-center justify-center text-muted-foreground space-y-2">
                    {isGenerating ? (
                        <>
                            <Loader2 className="h-10 w-10 animate-spin text-primary" />
                            <p>AI is generating your battle...</p>
                            <p className="text-xs">(This can take up to a minute)</p>
                        </>
                    ) : generatedVideoUrl ? (
                         <div className="w-full h-full">
                            <video key={generatedVideoUrl} src={generatedVideoUrl} controls autoPlay muted loop className="w-full h-full rounded-lg object-cover" />
                            <div className="flex justify-center gap-4 mt-2">
                                <Button asChild variant="outline">
                                    <a href={generatedVideoUrl} target="_blank" rel="noopener noreferrer">
                                        <PlayCircle className="mr-2 h-4 w-4" /> View Fullscreen
                                    </a>
                                </Button>
                            </div>
                         </div>
                    ) : null}
                </div>
            </CardContent>
        </Card>
      )}

        <Card className="bg-card/70 backdrop-blur-sm">
            <CardHeader>
                <CardTitle>Recent Arena Replays</CardTitle>
                <CardDescription>View recently generated cinematic battles from the arena.</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoadingReplays ? <div className="flex justify-center items-center py-10"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div> : 
                recentReplays.length === 0 ? <p className="text-muted-foreground text-center py-4">No arena replays have been generated yet.</p> :
                (
                    <div className="space-y-4">
                        {recentReplays.map(replay => (
                            <div key={replay.replayId} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border/50">
                                <div className="flex items-center gap-4">
                                     <Image src={replay.playerMechaImageUrl || ''} alt={replay.playerMechaName} width={48} height={64} className="rounded-md object-cover h-16 w-12"/>
                                    <div>
                                        <p className="font-semibold text-sm flex items-center">
                                            {replay.playerMechaName} vs {replay.opponentMechaName}
                                            {replay.result === 'Victory' && replay.playerMechaName === (replay.result === 'Victory' ? replay.playerMechaName : replay.opponentMechaName) && <Crown size={14} className="ml-2 text-yellow-400" />}
                                            {replay.result === 'Defeat' && replay.opponentMechaName === (replay.result === 'Victory' ? replay.playerMechaName : replay.opponentMechaName) && <Crown size={14} className="ml-2 text-yellow-400" />}
                                        </p>
                                        <p className="text-xs text-muted-foreground">{replay.battleTimestamp ? formatDistanceToNow(parseISO(replay.battleTimestamp as string), { addSuffix: true }) : 'Just now'}</p>
                                    </div>
                                </div>
                                {replay.videoUrl && replay.videoGenerationStatus === 'complete' ? (
                                    <Button asChild variant="outline" size="sm">
                                        <a href={replay.videoUrl} target="_blank" rel="noopener noreferrer"><PlayCircle className="mr-2 h-4 w-4" /> Watch</a>
                                    </Button>
                                ) : (
                                    <span className="text-xs text-muted-foreground italic">{replay.videoGenerationStatus}...</span>
                                )}
                            </div>
                        ))}
                         <div className="text-center mt-4">
                            <Button asChild variant="link">
                                <Link href="/replays"><History className="mr-2 h-4 w-4" /> View All Battle Replays</Link>
                            </Button>
                         </div>
                    </div>
                )}
            </CardContent>
        </Card>

      <Alert variant="default" className="border-yellow-500/30 bg-yellow-500/10">
        <AlertTriangle className="h-4 w-4 text-yellow-400" />
        <AlertTitle className="text-yellow-300">Experimental Feature</AlertTitle>
        <AlertDescription>
          This page is a proof-of-concept for on-demand video generation. The process may take up to a minute.
        </AlertDescription>
      </Alert>

    </div>
  );
}
    
    