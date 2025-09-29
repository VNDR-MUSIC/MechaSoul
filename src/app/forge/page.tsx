
"use client";

import { useState, useTransition, useEffect, useCallback, useRef } from 'react';
import { Tabs, TabsContent } from '@/components/ui/tabs'; 
import { PageTitle } from '@/components/game/PageTitle';
import { Sparkles, Dices, Bot, User, UserPlus, UserRoundPlus, Loader2, Volume2, Eye, PlayCircle, HelpCircle, GalleryHorizontal, ChevronLeft, ChevronRight, ArrowRight, LogIn } from 'lucide-react';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard'; 
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Mecha, Pilot, PilotSex } from '@/lib/types'; 
import { ForgeForm } from '@/components/game/ForgeForm';
import { RandomForgeSection } from '@/components/game/RandomForgeSection';
import { CustomPilotForgeForm } from '@/components/game/CustomPilotForgeForm';
import { RandomPilotForgeSection } from '@/components/game/RandomPilotForgeSection';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'; 
import Image from 'next/image'; 
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { generatePilotVoiceLines } from '@/lib/actions';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs, doc, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';


const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MAX_GALLERY_ITEMS = 12;

const toDate = (ts: any): string | null => {
    if (!ts) return null;
    if (ts.toDate) return ts.toDate().toISOString();
    if (ts._seconds) return new Date(ts._seconds * 1000).toISOString();
    return ts;
};

const ensureMechaDataIntegrity = (mechaData: any): Mecha => ({
  ...mechaData,
  createdAt: toDate(mechaData.createdAt),
  updatedAt: toDate(mechaData.updatedAt),
  pilots: mechaData.pilots || [],
  pilotIds: mechaData.pilotIds || [],
});

const ensurePilotDataIntegrity = (pilotData: any): Pilot => ({
    ...pilotData,
    createdAt: toDate(pilotData.createdAt),
    updatedAt: toDate(pilotData.updatedAt),
});


export default function ForgePage() {
  const [forgeType, setForgeType] = useState<'mecha' | 'pilot'>('mecha');
  const [subForgeType, setSubForgeType] = useState<'random' | 'custom'>('random');

  const [lastGeneratedMecha, setLastGeneratedMecha] = useState<Mecha | null>(null);
  const [lastGeneratedPilot, setLastGeneratedPilot] = useState<Pilot | null>(null);
  
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const [isLoadingPilotVoices, startPilotVoicesTransition] = useTransition();
  const { toast } = useToast();
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [galleryItems, setGalleryItems] = useState<(Mecha | Pilot)[]>([]);
  const [isClient, setIsClient] = useState(false);
  const [isLoadingGallery, setIsLoadingGallery] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState(200);
  const { width, height } = useWindowSize();
  
  const { user, loading: authLoading } = useAuth();

  const scrollAreaRef = useRef<HTMLDivElement>(null);

  const scrollGallery = (direction: 'left' | 'right') => {
    if (scrollAreaRef.current) {
        const scrollAmount = direction === 'left' ? -300 : 300;
        scrollAreaRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };


  useEffect(() => {
    setIsClient(true);
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [audioPlayer]); 

  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => setShowConfetti(false), 8000); // Confetti lasts 8 seconds
      return () => clearTimeout(timer);
    }
  }, [showConfetti]);


  const loadGalleryItems = useCallback(async () => {
    if (typeof window === 'undefined' || !db) return;
    setIsLoadingGallery(true);
    try {
        const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(MAX_GALLERY_ITEMS));
        const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(MAX_GALLERY_ITEMS));

        const [mechaSnapshots, pilotSnapshots] = await Promise.all([
            getDocs(mechasQuery),
            getDocs(pilotsQuery)
        ]);

        const mechas: Mecha[] = mechaSnapshots.docs.map(docSnap => ensureMechaDataIntegrity({ id: docSnap.id, ...docSnap.data() }));
        const pilots: Pilot[] = pilotSnapshots.docs.map(docSnap => ensurePilotDataIntegrity({ id: docSnap.id, ...docSnap.data() }));

        const allItems = [...mechas, ...pilots].sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt as string).getTime() : 0;
            const dateB = b.createdAt ? new Date(b.createdAt as string).getTime() : 0;
            return dateB - dateA;
        });

        setGalleryItems(allItems.slice(0, MAX_GALLERY_ITEMS));
    } catch (error) {
        console.error("Error loading gallery items from Firestore:", error);
        toast({ variant: "destructive", title: "Error Loading Gallery", description: "Could not fetch recent creations." });
    } finally {
        setIsLoadingGallery(false);
    }
  }, [toast]);
  
  useEffect(() => {
    if(isClient){
      loadGalleryItems();
    }
  }, [isClient, loadGalleryItems]); 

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

  const handleMechaGenerated = (newMecha: Mecha) => {
    setLastGeneratedMecha(ensureMechaDataIntegrity(newMecha));
    setLastGeneratedPilot(null); 
    setIsMechaSheetOpen(true);
    setIsPilotSheetOpen(false);
    loadGalleryItems(); // Refresh gallery from Firestore
    
    // Trigger confetti based on rarity
    switch (newMecha.rarity) {
        case 'Rare': setConfettiPieces(300); break;
        case 'Epic': setConfettiPieces(400); break;
        case 'Legendary':
        case 'Mythic':
        case 'Oni':
        case "Founder's Legacy":
            setConfettiPieces(600);
            break;
        default: setConfettiPieces(200);
    }
    setShowConfetti(true);
  };

  const handlePilotGenerated = (newPilot: Pilot) => {
    setLastGeneratedPilot(newPilot);
    setLastGeneratedMecha(null); 
    setIsPilotSheetOpen(true); 
    setIsMechaSheetOpen(false);
    loadGalleryItems(); // Refresh gallery from Firestore

    // Trigger confetti for the new pilot
    if ((newPilot.boostAmount || 0) >= 15) {
        setConfettiPieces(500); // Big celebration for high-stat pilots
    } else if ((newPilot.boostAmount || 0) >= 10) {
        setConfettiPieces(300);
    } else {
        setConfettiPieces(200);
    }
    setShowConfetti(true);
  };

  const viewMechaDetails = (mecha: Mecha) => {
    setLastGeneratedMecha(ensureMechaDataIntegrity(mecha));
    setIsMechaSheetOpen(true);
  };

  const viewPilotDetails = (pilot: Pilot) => { 
    setLastGeneratedPilot(pilot);
    setIsPilotSheetOpen(true);
  };

 const handleGeneratePilotVoices = async (pilotInput?: Pilot | null): Promise<Pilot | undefined> => {
    const targetPilot = pilotInput || lastGeneratedPilot;
    if (!targetPilot || !db) return undefined;

    let updatedPilotWithAudio: Pilot | undefined;

    return new Promise((resolve, reject) => {
      startPilotVoicesTransition(async () => {
        try {
          const result = await generatePilotVoiceLines({
            pilotName: targetPilot.name,
            pilotSpecies: targetPilot.species,
            pilotSex: targetPilot.sex,
            pilotDescription: targetPilot.backstory || "A skilled pilot.",
          });
          
          const updatedData = {
              voiceLines: result,
              updatedAt: serverTimestamp(),
          };

          const pilotDocRef = doc(db, PILOT_COLLECTION_NAME, targetPilot.id);
          await updateDoc(pilotDocRef, updatedData);

          updatedPilotWithAudio = { ...targetPilot, voiceLines: result };
          
          if (lastGeneratedPilot && lastGeneratedPilot.id === updatedPilotWithAudio.id) {
              setLastGeneratedPilot(updatedPilotWithAudio);
          }
          
          // No need to call onOpenChange as this is handled within the pilot details sheet now
          
          toast({ title: "Pilot Narrative Audio Generated!", description: `${targetPilot.name}'s story is ready.` });
          loadGalleryItems(); 
          resolve(updatedPilotWithAudio);
        } catch (error) {
          toast({ variant: "destructive", title: "Error Generating Pilot Audio", description: (error as Error).message });
          updatedPilotWithAudio = undefined; 
          reject(error);
        }
      });
    });
  };


  const getForgeIcon = () => {
    if (forgeType === 'mecha') return <Sparkles size={36} />;
    return <UserPlus size={36} />;
  }

  const getForgeSubtitle = () => {
    if (forgeType === 'mecha') return "Create your ultimate battle bot. Choose random generation or custom design.";
    return "Recruit or design a skilled pilot to unlock your Mecha's true potential.";
  }

  const ForgeTypeButton = ({ type, label, icon, activeType, colorClass }: { type: 'mecha' | 'pilot', label: string, icon: React.ReactNode, activeType: 'mecha' | 'pilot', colorClass: string }) => (
    <button
      onClick={() => { setForgeType(type); setSubForgeType('random'); }} 
      className={cn(
        "group relative w-28 h-28 md:w-36 md:h-36 rounded-xl overflow-hidden border-4 transition-all duration-300 ease-out focus:outline-none focus:ring-4 flex flex-col items-center justify-center text-white font-semibold shadow-lg",
        activeType === type ? `${colorClass} scale-105 shadow-xl ring-opacity-50` : 'border-muted opacity-80 hover:opacity-100 hover:border-opacity-50 ring-transparent',
        activeType === type ? (type === 'mecha' ? 'ring-primary/70' : 'ring-accent/70') : (type === 'mecha' ? 'hover:border-primary/50' : 'hover:border-accent/50')
      )}
      aria-label={`Forge ${label}`}
    >
      <div className="mb-2">{icon}</div>
      <span>{label}</span>
       <div className={cn(
          "absolute inset-0 transition-opacity duration-300 opacity-20 group-hover:opacity-30",
          activeType === type ? `${colorClass}` : (type === 'mecha' ? 'bg-primary' : 'bg-accent')
       )}></div>
    </button>
  );
  
  const SubForgeTypeButton = ({ type, label, icon, activeType, baseColorClass }: { type: 'random' | 'custom', label: string, icon: React.ReactNode, activeType: 'random' | 'custom', baseColorClass: string }) => (
     <button
        onClick={() => setSubForgeType(type)}
        className={cn(
            "flex-1 py-3 text-sm md:text-base rounded-md transition-all duration-200 flex items-center justify-center gap-2 border-2",
            activeType === type ? `${baseColorClass} text-white shadow-md` : `bg-muted/30 border-transparent hover:border-current text-muted-foreground hover:text-foreground`
        )}
    >
        {icon} {label}
    </button>
  );

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {showConfetti && <Confetti width={width} height={height} numberOfPieces={confettiPieces} recycle={false} />}
      <PageTitle 
        title={forgeType === 'mecha' ? "Mecha Forge" : "Pilot Hangar"}
        subtitle={getForgeSubtitle()}
        icon={getForgeIcon()}
      />
      
      {!user ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <LogIn className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Authentication Required</AlertTitle>
          <AlertDescription>
            You must be signed in to use the Forge. Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to create Mechas and recruit Pilots.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <div className="flex justify-center items-center space-x-4 md:space-x-6 mb-10">
            <ForgeTypeButton type="mecha" label="Mecha" icon={<Bot className="h-10 w-10 md:h-12 md:w-12" />} activeType={forgeType} colorClass="bg-gradient-to-br from-primary to-blue-700 border-primary" />
            <ForgeTypeButton type="pilot" label="Pilot" icon={<User className="h-10 w-10 md:h-12 md:w-12" />} activeType={forgeType} colorClass="bg-gradient-to-br from-accent to-purple-700 border-accent" />
          </div>
          
          <div className="w-full md:w-3/4 lg:w-1/2 mx-auto grid grid-cols-2 gap-3 mb-8">
            <SubForgeTypeButton type="random" label={forgeType === 'mecha' ? "Random Generation" : "Random Recruitment"} icon={forgeType === 'mecha' ? <Dices className="h-5 w-5" /> : <UserRoundPlus className="h-5 w-5" /> } activeType={subForgeType} baseColorClass={forgeType === 'mecha' ? "bg-primary border-primary/70" : "bg-accent border-accent/70"} />
            <SubForgeTypeButton type="custom" label={forgeType === 'mecha' ? "Custom Forge" : "Custom Design"} icon={forgeType === 'mecha' ? <Sparkles className="h-5 w-5" /> : <UserPlus className="h-5 w-5" />} activeType={subForgeType} baseColorClass={forgeType === 'mecha' ? "bg-primary border-primary/70" : "bg-accent border-accent/70"} />
          </div>


          <Tabs value={forgeType} className="w-full">
            <TabsContent value="mecha" className={cn(forgeType === 'mecha' ? "block" : "hidden")}>
                {subForgeType === 'random' && <RandomForgeSection onMechaGenerated={handleMechaGenerated} />}
                {subForgeType === 'custom' && <ForgeForm onMechaGenerated={handleMechaGenerated} />}
            </TabsContent>

            <TabsContent value="pilot" className={cn(forgeType === 'pilot' ? "block" : "hidden")}>
                {subForgeType === 'random' && <RandomPilotForgeSection onPilotGenerated={handlePilotGenerated} />}
                {subForgeType === 'custom' && <CustomPilotForgeForm onPilotGenerated={handlePilotGenerated} />}
            </TabsContent>
          </Tabs>

          {(lastGeneratedMecha || lastGeneratedPilot) && (
            <section className="mt-12">
              <h2 className="font-headline text-2xl md:text-3xl font-semibold mb-6 flex items-center">
                {lastGeneratedMecha ? <Bot className="mr-3 h-7 w-7 text-primary" /> : <User className="mr-3 h-7 w-7 text-accent" />}
                Last Generated {lastGeneratedMecha ? 'Mecha' : 'Pilot'}
              </h2>
              <div className="flex justify-center">
                {lastGeneratedMecha && (
                  <MechaCard 
                    mecha={lastGeneratedMecha} 
                    onViewDetails={viewMechaDetails}
                    className="w-[280px] sm:w-[300px] md:w-[320px]"
                  />
                )}
                {lastGeneratedPilot && (
                  <Card className="w-[280px] sm:w-[300px] md:w-[350px] bg-card/80 backdrop-blur-sm p-4 space-y-3">
                    <CardHeader className="p-0 items-center">
                      {lastGeneratedPilot.avatarUrl && (
                        <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-3 w-full">
                          <Image
                            src={lastGeneratedPilot.avatarUrl}
                            alt={lastGeneratedPilot.name}
                            fill
                            style={{objectFit:"cover"}}
                            sizes="(max-width: 768px) 100vw, 33vw"
                            data-ai-hint={`${lastGeneratedPilot.species.toLowerCase()} ${lastGeneratedPilot.sex.toLowerCase()} pilot GITS anime`}
                          />
                        </div>
                      )}
                      <CardTitle className="font-headline text-xl truncate text-accent">
                        {lastGeneratedPilot.name}
                      </CardTitle>
                      <CardDescription className="text-sm text-muted-foreground p-0">
                        {lastGeneratedPilot.species} - {lastGeneratedPilot.sex} {lastGeneratedPilot.pronouns ? `(${lastGeneratedPilot.pronouns})` : ''}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0 space-y-2">
                      <p className="text-xs text-muted-foreground/90 italic line-clamp-2">
                        Trait: {lastGeneratedPilot.pilotTrait}
                      </p>
                      <div className="flex flex-col space-y-2 pt-2 border-t border-border/50 mt-2">
                        {!lastGeneratedPilot.voiceLines?.pilotNarrativeAudioUrl ? (
                          <Button onClick={() => handleGeneratePilotVoices(lastGeneratedPilot)} disabled={isLoadingPilotVoices} className="w-full bg-accent/80 hover:bg-accent/70 text-accent-foreground text-xs py-2 h-auto" size="sm">
                            {isLoadingPilotVoices ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                            Generate Narrative Audio
                          </Button>
                        ) : (
                          <div className="text-xs space-y-1">
                            <p><strong>Narrative Audio:</strong> <span className="text-muted-foreground italic">Ready</span></p>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full mt-1 text-xs py-1 h-auto border-accent/50 text-accent hover:bg-accent/10 hover:text-accent-foreground"
                              onClick={() => playAudio(lastGeneratedPilot.voiceLines?.pilotNarrativeAudioUrl)}
                            >
                              <PlayCircle className="mr-1 h-3 w-3"/> Play Narrative
                            </Button>
                          </div>
                        )}
                        <Button variant="outline" size="sm" onClick={() => viewPilotDetails(lastGeneratedPilot!)} className="w-full text-xs py-2 h-auto">
                            <Eye className="mr-2 h-4 w-4" /> View Full Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </section>
          )}
        </>
      )}

      {isClient && (
        <section className="mt-12">
            <div className="flex items-center justify-between mb-6">
                <h2 className="font-headline text-2xl md:text-3xl font-semibold flex items-center">
                    <GalleryHorizontal className="mr-3 h-7 w-7 text-primary" /> Global Forge Gallery
                </h2>
                <Button asChild variant="link" className="text-accent hover:text-primary">
                    <Link href="/gallery">See All <ArrowRight className="ml-1 h-4 w-4" /></Link>
                </Button>
            </div>
          
          {isLoadingGallery ? (
            <div className="text-center py-10">
              <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
              <p className="text-muted-foreground mt-4">Loading Latest Creations...</p>
            </div>
          ) : galleryItems.length === 0 ? (
            <Card className="bg-card/70 backdrop-blur-md">
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">The global forge gallery is currently empty. Be the first to create a Mecha or Pilot!</p>
              </CardContent>
            </Card>
          ) : (
             <div className="relative">
                <Button variant="outline" size="icon" className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 h-10 w-10 rounded-full" onClick={() => scrollGallery('left')}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <ScrollArea className="w-full" viewportRef={scrollAreaRef}>
                    <div className="flex space-x-4 pb-4">
                    {galleryItems.map((item) => {
                        if ('coreClass' in item) { // It's a Mecha
                        return (
                            <MechaCard
                            key={`gallery-mecha-${item.id}`}
                            mecha={item as Mecha}
                            onViewDetails={viewMechaDetails}
                            className="w-[220px] sm:w-[250px] flex-shrink-0"
                            />
                        );
                        } else if ('species' in item) { // It's a Pilot
                        return (
                            <PilotCard
                            key={`gallery-pilot-${item.id}`}
                            pilot={item as Pilot}
                            onViewDetails={viewPilotDetails}
                            className="w-[220px] sm:w-[250px] flex-shrink-0"
                            />
                        );
                        }
                        return null;
                    })}
                    </div>
                    <ScrollBar orientation="horizontal" className="invisible" />
                </ScrollArea>
                 <Button variant="outline" size="icon" className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 h-10 w-10 rounded-full" onClick={() => scrollGallery('right')}>
                    <ChevronRight className="h-6 w-6" />
                </Button>
             </div>
          )}
        </section>
      )}


      {lastGeneratedMecha && isMechaSheetOpen && (
        <MechaDetailsSheet
          mecha={lastGeneratedMecha}
          isOpen={isMechaSheetOpen}
          onOpenChange={(open, updatedMecha) => {
            setIsMechaSheetOpen(open);
            if (!open) {
                if(audioPlayer) audioPlayer.pause();
                if (updatedMecha) setLastGeneratedMecha(updatedMecha); // Update local state if sheet changed it
                loadGalleryItems(); // Refresh gallery on close in case of updates
            }
          }}
        />
      )}
      {lastGeneratedPilot && isPilotSheetOpen && ( 
        <PilotDetailsSheet
          pilot={lastGeneratedPilot}
          isOpen={isPilotSheetOpen}
          onOpenChange={(open, updatedPilot) => { // Accept updated pilot
            setIsPilotSheetOpen(open);
            if(!open && audioPlayer) audioPlayer.pause();
            if (updatedPilot) setLastGeneratedPilot(updatedPilot);
            loadGalleryItems(); // Always refresh gallery on close
          }}
        />
      )}
    </div>
  );
}
