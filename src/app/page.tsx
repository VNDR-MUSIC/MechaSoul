
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useTransition, useCallback } from 'react'; 
import type { Mecha, Pilot, PilotSex, LeaderboardEntry } from '@/lib/types';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { TopLeaderboardCard } from '@/components/game/TopLeaderboardCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Sparkles, Gamepad2, Trophy, ShieldCheck, CandlestickChart, Users, Bot, UserCircle, Loader2, PlayCircle, Info, FileText } from 'lucide-react';
import { generatePilotVoiceLines as callGeneratePilotVoiceLinesServerAction } from '@/lib/actions';
import { useToast } from "@/hooks/use-toast";
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs, doc, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { getLeaderboardData } from './championship/actions';
import type { Timestamp } from 'firebase/firestore';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MAX_SHOWCASE_ITEMS = 7;

const features = [
  {
    icon: <Sparkles className="h-8 w-8 text-accent" />,
    title: 'AI-Powered Creation',
    description: "Design unique Mechas & Pilots using advanced AI, or let fate decide with random generation. Customize every detail to forge your legend.",
    link: '/forge',
  },
  {
    icon: <ShieldCheck className="h-8 w-8 text-accent" />,
    title: 'Own Your Assets (NFTs)',
    description: "Mint your prized Mechas as NFTs on the blockchain for verifiable ownership, stat boosts, and the potential to trade on future marketplaces.",
    link: '/my-mechas',
  },
  {
    icon: <CandlestickChart className="h-8 w-8 text-accent" />,
    title: 'Simulated Token Exchange',
    description: "Experience a dynamic marketplace. Trade conceptual MECHA & SOUL tokens against VSD, learn market mechanics, and strategize your portfolio.",
    link: '/order',
  },
  {
    icon: <Gamepad2 className="h-8 w-8 text-accent" />,
    title: 'Engage & Explore',
    description: "Dive into the MechaSoul universe. Scan QR codes to view profiles, (conceptually) battle rivals, and uncover rich lore.",
    link: '/battle',
  },
];

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const ensureMechaDataIntegrity = (mechaData: any): Mecha => {
  const mecha = { ...mechaData } as Mecha;
  return {
    ...mecha,
    imageUrl: mecha.imageUrl || null, 
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    stats: mecha.stats || { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50}, 
    createdAt: mecha.createdAt, // Keep Firestore timestamp
    updatedAt: mecha.updatedAt,
  };
};

const ensurePilotDataIntegrity = (pilotData: any): Pilot => {
  const pilot = { ...pilotData } as Pilot;
  return {
    ...pilot,
    avatarUrl: pilot.avatarUrl || null,
    backstory: pilot.backstory || "A skilled operative.",
    pronouns: pilot.pronouns || undefined,
    voiceLines: pilot.voiceLines || undefined,
    createdAt: pilot.createdAt, // Keep Firestore timestamp
    updatedAt: pilot.updatedAt,
  };
};


export default function HomePage() {
  const [showcasedMecha, setShowcasedMecha] = useState<Mecha | null>(null);
  const [horizontalScrollMechas, setHorizontalScrollMechas] = useState<Mecha[]>([]);
  const [selectedMechaForSheet, setSelectedMechaForSheet] = useState<Mecha | null>(null);
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  
  const [featuredPilot, setFeaturedPilot] = useState<Pilot | null>(null);
  const [selectedPilotForSheet, setSelectedPilotForSheet] = useState<Pilot | null>(null);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const [isLoadingFeaturedPilotVoices, startFeaturedPilotVoicesTransition] = useTransition();
  const { toast } = useToast();

  const [isClient, setIsClient] = useState(false);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]); 
  const [isLoadingShowcase, setIsLoadingShowcase] = useState(true);


  const loadShowcaseItems = useCallback(async () => {
    if (!isClient || !db) return;
    setIsLoadingShowcase(true);
    try {
      // Fetch latest Mecha for showcase
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(1));
      const mechaSnapshot = await getDocs(mechasQuery);
      if (!mechaSnapshot.empty) {
        const mechaData = ensureMechaDataIntegrity({ id: mechaSnapshot.docs[0].id, ...mechaSnapshot.docs[0].data() });
        setShowcasedMecha(mechaData);
      } else {
        setShowcasedMecha(null);
      }

      // Fetch latest Mechas for horizontal scroll (excluding the main showcased one if possible)
      const scrollMechasQuery = query(collection(db, MECHA_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(MAX_SHOWCASE_ITEMS));
      const scrollMechasSnapshot = await getDocs(scrollMechasQuery);
      const fetchedScrollMechas = scrollMechasSnapshot.docs.map(doc => ensureMechaDataIntegrity({ id: doc.id, ...doc.data() }));
      
      // Filter out the main showcased mecha if it's in the scroll list
      const uniqueScrollMechas = showcasedMecha 
        ? fetchedScrollMechas.filter(m => m.id !== showcasedMecha.id).slice(0, MAX_SHOWCASE_ITEMS -1)
        : fetchedScrollMechas.slice(0, MAX_SHOWCASE_ITEMS);
      setHorizontalScrollMechas(uniqueScrollMechas);

      // Fetch latest Pilot
      const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(1));
      const pilotSnapshot = await getDocs(pilotsQuery);
      if (!pilotSnapshot.empty) {
        const pilotData = ensurePilotDataIntegrity({ id: pilotSnapshot.docs[0].id, ...pilotSnapshot.docs[0].data() });
        setFeaturedPilot(pilotData);
      } else {
        setFeaturedPilot(null);
      }

      // Fetch leaderboard data
      const leaderboardData = await getLeaderboardData();
      setLeaderboardEntries(leaderboardData);

    } catch (error) {
      console.error("Error loading showcase items from Firestore:", error);
      toast({ variant: "destructive", title: "Showcase Error", description: "Could not load recent creations." });
      setShowcasedMecha(null); // Clear on error
      setHorizontalScrollMechas([]);
      setFeaturedPilot(null);
      setLeaderboardEntries([]);
    } finally {
      setIsLoadingShowcase(false);
    }
  }, [isClient, toast, showcasedMecha?.id]); // Depend on showcasedMecha.id to re-run filtering

  useEffect(() => {
    setIsClient(true);
  }, []); 

  useEffect(() => {
    if(isClient) {
        loadShowcaseItems();
    }
    
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [isClient, loadShowcaseItems]);


  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) {
      audioPlayer.pause(); 
    }
    if (audioUrl) {
      const newAudio = new Audio(audioUrl);
      setAudioPlayer(newAudio);
      newAudio.play().catch(e => {
        console.error("Error playing audio:", e);
        toast({ variant: "destructive", title: "Playback Error", description: "Could not play audio."});
      });
    } else {
      toast({ variant: "default", title: "No Audio", description: "No audio data available for this line."});
    }
  };


  const viewMechaDetailsOnPage = (mecha: Mecha) => {
    setSelectedMechaForSheet(ensureMechaDataIntegrity(mecha));
    setIsMechaSheetOpen(true);
  };

  const handleMechaSheetOpenChange = (open: boolean, updatedMecha?: Mecha) => {
    setIsMechaSheetOpen(open);
    if (!open) {
        setSelectedMechaForSheet(null);
        if (audioPlayer) audioPlayer.pause();
        if (updatedMecha) loadShowcaseItems(); // Refresh showcase if mecha was updated in sheet
    }
  };

  const viewPilotDetailsOnPage = (pilot: Pilot) => {
    setSelectedPilotForSheet(ensurePilotDataIntegrity(pilot));
    setIsPilotSheetOpen(true);
  };

  const handlePilotSheetOpenChange = (open: boolean) => {
    setIsPilotSheetOpen(open);
    if (!open) {
      setSelectedPilotForSheet(null);
      if (audioPlayer) audioPlayer.pause();
      // Potentially refresh featuredPilot if it was the one being viewed and got updated
      if (featuredPilot && selectedPilotForSheet && featuredPilot.id === selectedPilotForSheet.id) {
          loadShowcaseItems(); // Refresh entire showcase to get latest pilot data
      }
    }
  };

 const handleGenerateFeaturedPilotVoices = async (pilotId: string): Promise<Pilot | void> => {
    const targetPilot = selectedPilotForSheet?.id === pilotId ? selectedPilotForSheet : featuredPilot?.id === pilotId ? featuredPilot : null;
    if (!targetPilot || !db) return;

    let updatedPilotWithAudio: Pilot | undefined;

    startFeaturedPilotVoicesTransition(async () => {
      try {
        const result = await callGeneratePilotVoiceLinesServerAction({
          pilotName: targetPilot.name,
          pilotSpecies: targetPilot.species,
          pilotSex: targetPilot.sex, 
          pilotDescription: targetPilot.backstory || "A skilled pilot.",
        });
        
        const pilotDocRef = doc(db, PILOT_COLLECTION_NAME, targetPilot.id);
        await updateDoc(pilotDocRef, { voiceLines: result, updatedAt: serverTimestamp() });
        
        updatedPilotWithAudio = { ...targetPilot, voiceLines: result, updatedAt: new Date() as any }; // client-side timestamp
        
        if (selectedPilotForSheet && selectedPilotForSheet.id === updatedPilotWithAudio.id) {
           setSelectedPilotForSheet(updatedPilotWithAudio); 
        }
        if (featuredPilot && featuredPilot.id === updatedPilotWithAudio.id) {
           setFeaturedPilot(updatedPilotWithAudio); 
        }
        
        toast({ title: "Pilot Narrative Audio Generated!", description: `${targetPilot.name}'s story is ready!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Pilot Audio", description: (error as Error).message });
        updatedPilotWithAudio = undefined; 
      }
    });
    return updatedPilotWithAudio; 
  };


  return (
    <div className="flex flex-col items-center text-center space-y-12 py-8 md:py-16">
      <section className="w-full max-w-4xl mx-auto animate-fadeIn">
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          MECHA SOUL
        </h1>
        <h2 className="font-headline text-3xl md:text-5xl font-semibold mt-2 text-primary">
          HyperForge Protocol
        </h2>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Forge unique AI-powered Mechas & Pilots. Claim true ownership with NFTs, explore a dynamic simulated market, and battle for glory.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
            <Link href="/forge">Forge Your Legend <Sparkles className="ml-2 h-5 w-5" /></Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
            <Link href="/how-it-works">Explore the Ecosystem <Info className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>
      
      <section className="w-full max-w-7xl mx-auto pt-12 animate-slideUp animation-delay-450">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-12 flex items-center justify-center">
          <Bot className="mr-3 h-8 w-8 text-primary" /> Latest from the Global Forge
        </h3>
        {isLoadingShowcase ? (
          <div className="text-center py-10">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground mt-4">Loading Latest Creations...</p>
          </div>
        ) : (showcasedMecha || horizontalScrollMechas.length > 0) ? (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {showcasedMecha && (
              <div className="lg:min-w-[380px] lg:w-[35%] w-full mx-auto lg:mx-0 flex-shrink-0 p-3 rounded-xl border-4 border-primary/50 shadow-2xl shadow-primary/60 bg-card/50 backdrop-blur-sm ring-primary animate-pulse-ring transform hover:scale-[1.01] transition-transform duration-300">
                <MechaCard
                  mecha={showcasedMecha}
                  onViewDetails={viewMechaDetailsOnPage}
                  className="w-full h-full" 
                />
              </div>
            )}

            {horizontalScrollMechas.length > 0 && (
              <div className="flex-grow min-w-0 w-full lg:max-w-none">
                <h4 className="font-headline text-xl md:text-2xl font-semibold mb-4 text-center lg:text-left">
                  Explore More Forges
                </h4>
                <div className="flex space-x-4 overflow-x-auto pb-4 pt-2 scrollbar-thin scrollbar-thumb-primary/40 scrollbar-track-transparent scrollbar-thumb-rounded-full">
                  {horizontalScrollMechas.map((mecha) => (
                    <MechaCard
                      key={mecha.id}
                      mecha={mecha}
                      onViewDetails={viewMechaDetailsOnPage}
                      className="w-[280px] sm:w-[300px] flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <Card className="bg-card/70 backdrop-blur-md">
              <CardHeader>
                  <CardTitle className="font-headline text-2xl flex items-center justify-center">
                      <Bot className="mr-3 h-8 w-8 text-primary" /> The Forge is Quiet
                  </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                      No Mechas forged globally yet. Head to the Forge to be the first!
                  </p>
                  <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                      <Link href="/forge">Go to Forge <Sparkles className="ml-2 h-5 w-5" /></Link>
                  </Button>
              </CardContent>
          </Card>
        )}
         <div className="mt-12 text-center">
          <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
              <Link href="/my-mechas">View My Hangar <Users className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>
      
      {isClient && featuredPilot && !isLoadingShowcase && (
         <section className="w-full max-w-2xl mx-auto pt-12 animate-slideUp animation-delay-400">
            <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-8 flex items-center justify-center">
                <UserCircle className="mr-3 h-8 w-8 text-accent" /> Meet the Latest Commander
            </h3>
            <Card className="bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-accent/20 transition-shadow flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6 p-4">
                {(!featuredPilot.avatarUrl || featuredPilot.avatarUrl.includes('placehold.co')) ? (
                    <ImagePlaceholder 
                        iconType="pilot" 
                        dataAiHint={`${(featuredPilot.species || 'unknown').toLowerCase()} ${(featuredPilot.sex || 'unknown').toLowerCase()} pilot GITS anime`} 
                        className="w-full md:w-1/3 lg:w-1/4 flex-shrink-0 self-center md:self-start shadow-md"
                        aspectRatio="aspect-[3/4]"
                    />
                ) : (
                  <div className="w-full md:w-1/3 lg:w-1/4 flex-shrink-0 aspect-[3/4] relative rounded-md overflow-hidden self-center md:self-start shadow-md">
                    <Image
                      src={featuredPilot.avatarUrl}
                      alt={featuredPilot.name}
                      fill
                      style={{objectFit:"cover"}}
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 25vw, 20vw"
                      data-ai-hint={`${(featuredPilot.species || 'unknown').toLowerCase()} ${(featuredPilot.sex || 'unknown').toLowerCase()} pilot GITS anime`}
                    />
                  </div>
                )}
                <div className="w-full md:w-2/3 lg:w-3/4 flex flex-col text-center md:text-left">
                  <CardHeader className="p-2">
                    <CardTitle className="font-headline text-2xl truncate text-accent">
                      {featuredPilot.name}
                    </CardTitle>
                    <CardDescription className="text-md text-muted-foreground">
                      {featuredPilot.species} - {featuredPilot.sex || 'N/A'} {featuredPilot.pronouns ? `(${featuredPilot.pronouns})` : ''}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-2 flex-grow">
                    <p className="text-sm text-muted-foreground/90 italic mb-3">
                     "{featuredPilot.pilotTrait}"
                    </p>
                    {featuredPilot.voiceLines?.pilotNarrativeAudioUrl && (
                        <Button 
                            variant="link" 
                            size="sm" 
                            className="text-accent p-0 h-auto text-xs"
                            onClick={() => playAudio(featuredPilot.voiceLines?.pilotNarrativeAudioUrl)}
                        >
                            <PlayCircle className="mr-1 h-4 w-4"/> Listen to Pilot Narrative
                        </Button>
                    )}
                  </CardContent>
                  <CardFooter className="p-2 flex justify-center md:justify-start">
                     <Button variant="outline" size="sm" onClick={() => viewPilotDetailsOnPage(featuredPilot)} className="w-full md:w-auto text-sm py-2 h-auto border-accent text-accent hover:bg-accent/10 hover:text-accent-foreground">
                        View Full Details
                    </Button>
                  </CardFooter>
                </div>
              </Card>
         </section>
      )}
      {isClient && !featuredPilot && !isLoadingShowcase && (
          <section className="w-full max-w-2xl mx-auto pt-12 animate-slideUp animation-delay-400">
            <Card className="bg-card/70 backdrop-blur-md">
              <CardHeader>
                  <CardTitle className="font-headline text-2xl flex items-center justify-center">
                      <UserCircle className="mr-3 h-8 w-8 text-accent" /> Recruit a Pilot
                  </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                      No Pilots recruited globally yet. Visit the Forge to find the first commander!
                  </p>
                  <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                      <Link href="/forge">Recruit Pilot <Sparkles className="ml-2 h-5 w-5" /></Link>
                  </Button>
              </CardContent>
          </Card>
        </section>
      )}


      {isClient && leaderboardEntries.length > 0 && !isLoadingShowcase && (
         <section className="w-full max-w-4xl mx-auto pt-12 animate-slideUp animation-delay-500">
           <TopLeaderboardCard entries={leaderboardEntries} />
         </section>
      )}


      <section className="w-full max-w-6xl mx-auto pt-12 animate-slideUp animation-delay-600">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-12">Core Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="bg-card/80 backdrop-blur-sm hover:shadow-accent/20 hover:shadow-lg transition-shadow duration-300 flex flex-col">
              <CardHeader className="items-center">
                {feature.icon}
                <CardTitle className="mt-4 text-2xl font-headline">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <CardDescription className="text-muted-foreground text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
              <div className="p-6 pt-0">
                <Button asChild variant="link" className="text-accent p-0 h-auto">
                  <Link href={feature.link}>Learn More &rarr;</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="w-full max-w-4xl mx-auto py-16 animate-fadeIn animation-delay-900">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-6">Join the Revolution</h3>
        <p className="text-lg text-muted-foreground mb-8">
          Connect your wallet, start forging your Mecha army, engage in the simulated economy, and prepare for epic battles. The HyperForge Protocol awaits your command.
        </p>
        <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
          <Link href="/forge">Get Started Now</Link>
        </Button>
      </section>

      {selectedMechaForSheet && isMechaSheetOpen && (
        <MechaDetailsSheet
          mecha={selectedMechaForSheet}
          isOpen={isMechaSheetOpen}
          onOpenChange={handleMechaSheetOpenChange}
        />
      )}

      {selectedPilotForSheet && isPilotSheetOpen && ( 
        <PilotDetailsSheet
          pilot={selectedPilotForSheet}
          isOpen={isPilotSheetOpen}
          onOpenChange={handlePilotSheetOpenChange}
          onGenerateVoiceLines={async () => { 
            if(selectedPilotForSheet) {
             const updatedPilot = await handleGenerateFeaturedPilotVoices(selectedPilotForSheet.id);
             return updatedPilot;
            }
          }} 
          isLoadingVoiceLines={isLoadingFeaturedPilotVoices} 
        />
      )}
    </div>
  );
}
