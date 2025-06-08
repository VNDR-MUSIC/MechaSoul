
"use client";

import { useState, useTransition, useEffect } from 'react';
import { Tabs, TabsContent } from '@/components/ui/tabs'; // Removed TabsList, TabsTrigger
import { PageTitle } from '@/components/game/PageTitle';
import { Sparkles, Dices, Bot, User, UserPlus, UserRoundPlus, Loader2, Volume2, Eye, PlayCircle, HelpCircle, GalleryHorizontal } from 'lucide-react';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard'; 
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Mecha, Pilot, PilotVoiceLinesOutput } from '@/lib/types';
import { ForgeForm } from '@/components/game/ForgeForm';
import { RandomForgeSection } from '@/components/game/RandomForgeSection';
import { CustomPilotForgeForm } from '@/components/game/CustomPilotForgeForm';
import { RandomPilotForgeSection } from '@/components/game/RandomPilotForgeSection';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image'; // Added Image import
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { generatePilotVoiceLines as callGeneratePilotVoiceLines } from '@/lib/actions';
// Removed Tooltip imports as they are no longer used for the toggle
import { ScrollArea } from '@/components/ui/scroll-area';
import { useBackgroundVideo } from '@/contexts/BackgroundVideoContext';

const MAX_GALLERY_ITEMS = 12;
const PILOT_FORGE_VIDEO_URL = "https://indiemedia.llc/MechaSoul/bg3.mp4";

export default function ForgePage() {
  const [forgeType, setForgeType] = useState<'mecha' | 'pilot'>('mecha');
  const [lastGeneratedMecha, setLastGeneratedMecha] = useState<Mecha | null>(null);
  const [lastGeneratedPilot, setLastGeneratedPilot] = useState<Pilot | null>(null);
  
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const [isLoadingPilotVoices, startPilotVoicesTransition] = useTransition();
  const { toast } = useToast();
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [galleryItems, setGalleryItems] = useState<(Mecha | Pilot)[]>([]);
  const [isClient, setIsClient] = useState(false);

  const { setOverrideVideoUrl } = useBackgroundVideo();

  useEffect(() => {
    setIsClient(true);
    if (forgeType === 'pilot') {
      setOverrideVideoUrl(PILOT_FORGE_VIDEO_URL);
    } else {
      setOverrideVideoUrl(null);
    }

    return () => {
      setOverrideVideoUrl(null);
    };
  }, []); 

  useEffect(() => {
    if (forgeType === 'pilot') {
      setOverrideVideoUrl(PILOT_FORGE_VIDEO_URL);
    } else {
      setOverrideVideoUrl(null);
    }
  }, [forgeType, setOverrideVideoUrl]);


  const loadGalleryItems = () => {
    if (typeof window === 'undefined') return;

    const storedMechasRaw = localStorage.getItem('recentlyForgedMechas');
    const storedPilotsRaw = localStorage.getItem('recentlyForgedPilots');

    let mechas: Mecha[] = [];
    let pilots: Pilot[] = [];

    if (storedMechasRaw) {
      try {
        mechas = JSON.parse(storedMechasRaw) as Mecha[];
      } catch (e) { console.error("Error parsing recentlyForgedMechas", e); }
    }
    if (storedPilotsRaw) {
      try {
        pilots = JSON.parse(storedPilotsRaw) as Pilot[];
      } catch (e) { console.error("Error parsing recentlyForgedPilots", e); }
    }
    
    const recentMechas = mechas.slice(0, Math.ceil(MAX_GALLERY_ITEMS / 2));
    const recentPilots = pilots.slice(0, Math.floor(MAX_GALLERY_ITEMS / 2));
    
    let displayItems: (Mecha | Pilot)[] = [];
    let mIndex = 0, pIndex = 0;
    while(displayItems.length < MAX_GALLERY_ITEMS && (mIndex < recentMechas.length || pIndex < recentPilots.length)) {
        if (mIndex < recentMechas.length) displayItems.push(recentMechas[mIndex++]);
        if (displayItems.length < MAX_GALLERY_ITEMS && pIndex < recentPilots.length) displayItems.push(recentPilots[pIndex++]);
    }
    
    setGalleryItems(displayItems.slice(0, MAX_GALLERY_ITEMS));
  };
  
  useEffect(() => {
    if(isClient){
      loadGalleryItems();
    }
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [isClient]); 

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
    setLastGeneratedMecha(newMecha);
    setLastGeneratedPilot(null); 
    setIsMechaSheetOpen(true);
    setIsPilotSheetOpen(false);
    loadGalleryItems(); 
  };

  const handlePilotGenerated = (newPilot: Pilot) => {
    const pilotForState = { ...newPilot, voiceLines: undefined };
    setLastGeneratedPilot(pilotForState);
    setLastGeneratedMecha(null); 
    setIsPilotSheetOpen(false); 
    setIsMechaSheetOpen(false);
    loadGalleryItems(); 
  };

  const viewMechaDetails = (mecha: Mecha) => {
    setLastGeneratedMecha(mecha);
    setIsMechaSheetOpen(true);
  };

  const viewPilotDetails = (pilot: Pilot) => { 
    setLastGeneratedPilot(pilot);
    setIsPilotSheetOpen(true);
  };

  const handleGeneratePilotVoices = async (pilotToUpdate?: Pilot) => {
    const targetPilot = pilotToUpdate || lastGeneratedPilot;
    if (!targetPilot) return;

    let updatedPilotWithAudio: Pilot | undefined;
    startPilotVoicesTransition(async () => {
      try {
        const result = await callGeneratePilotVoiceLines({
          pilotName: targetPilot.name,
          pilotSpecies: targetPilot.species,
          pilotDescription: targetPilot.backstory || "A skilled pilot.",
        });
        updatedPilotWithAudio = { ...targetPilot, voiceLines: result };
        
        if (lastGeneratedPilot && lastGeneratedPilot.id === updatedPilotWithAudio.id) {
            setLastGeneratedPilot(updatedPilotWithAudio);
            localStorage.setItem('lastForgedPilot', JSON.stringify(updatedPilotWithAudio)); 
            const recentPilotsRaw = localStorage.getItem('recentlyForgedPilots');
            if (recentPilotsRaw) {
                let recentPilotsList = JSON.parse(recentPilotsRaw) as Pilot[];
                const index = recentPilotsList.findIndex(p => p.id === updatedPilotWithAudio!.id);
                if (index !== -1) {
                    recentPilotsList[index] = updatedPilotWithAudio!;
                    localStorage.setItem('recentlyForgedPilots', JSON.stringify(recentPilotsList));
                }
            }
        }
        
        toast({ title: "Pilot Voice Audio Generated!", description: `${targetPilot.name} is ready to communicate!` });
        loadGalleryItems(); 
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Pilot Audio", description: (error as Error).message });
        updatedPilotWithAudio = undefined; 
      }
    });
     return updatedPilotWithAudio; 
  };


  const getForgeIcon = () => {
    if (forgeType === 'mecha') return <Sparkles size={36} />;
    return <UserPlus size={36} />;
  }

  const getForgeSubtitle = () => {
    if (forgeType === 'mecha') return "Create your ultimate battle bot. Choose random generation or custom design.";
    return "Recruit or design a skilled pilot to unlock your Mecha's true potential.";
  }


  return (
    <div className="space-y-8">
      <PageTitle 
        title={forgeType === 'mecha' ? "Mecha Forge" : "Pilot Hangar"}
        subtitle={getForgeSubtitle()}
        icon={getForgeIcon()}
      />

      <Tabs 
        value={forgeType} 
        // onValueChange is implicitly handled by setForgeType in the image buttons
        className="w-full"
      >
        {/* New Image Toggle Buttons */}
        <div className="flex justify-center items-center space-x-4 md:space-x-6 mb-10">
          <button
            onClick={() => setForgeType('mecha')}
            className={`group relative w-28 h-28 md:w-36 md:h-36 rounded-xl overflow-hidden border-4 transition-all duration-300 ease-out focus:outline-none focus:ring-4
                        ${forgeType === 'mecha' ? 'border-primary scale-105 shadow-xl shadow-primary/40 ring-primary/50' : 'border-muted opacity-70 hover:opacity-100 hover:border-primary/50 ring-transparent'}`}
            aria-label="Forge Mecha"
          >
            <Image 
              src="https://placehold.co/144x144.png" 
              alt="Forge Mecha" 
              layout="fill" 
              objectFit="cover" 
              className="transition-transform duration-300 group-hover:scale-110"
              data-ai-hint="mecha robot" 
            />
            <div className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity duration-300 
                           ${forgeType === 'mecha' ? 'opacity-0' : 'opacity-100 group-hover:opacity-30'}`}>
              <Bot className="h-10 w-10 md:h-12 md:w-12 text-white/90" />
            </div>
            <span className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md text-xs font-semibold shadow-md
                             ${forgeType === 'mecha' ? 'bg-primary text-primary-foreground' : 'bg-muted/80 text-muted-foreground group-hover:bg-primary/70 group-hover:text-primary-foreground'}`}>
              Mecha
            </span>
          </button>

          <button
            onClick={() => setForgeType('pilot')}
            className={`group relative w-28 h-28 md:w-36 md:h-36 rounded-xl overflow-hidden border-4 transition-all duration-300 ease-out focus:outline-none focus:ring-4
                        ${forgeType === 'pilot' ? 'border-accent scale-105 shadow-xl shadow-accent/30 ring-accent/50' : 'border-muted opacity-70 hover:opacity-100 hover:border-accent/50 ring-transparent'}`}
            aria-label="Forge Pilot"
          >
            <Image 
              src="https://placehold.co/144x144.png" 
              alt="Forge Pilot" 
              layout="fill" 
              objectFit="cover" 
              className="transition-transform duration-300 group-hover:scale-110"
              data-ai-hint="pilot character" 
            />
            <div className={`absolute inset-0 flex items-center justify-center bg-black/50 transition-opacity duration-300 
                           ${forgeType === 'pilot' ? 'opacity-0' : 'opacity-100 group-hover:opacity-30'}`}>
              <User className="h-10 w-10 md:h-12 md:w-12 text-white/90" />
            </div>
             <span className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-md text-xs font-semibold shadow-md
                             ${forgeType === 'pilot' ? 'bg-accent text-accent-foreground' : 'bg-muted/80 text-muted-foreground group-hover:bg-accent/70 group-hover:text-accent-foreground'}`}>
              Pilot
            </span>
          </button>
        </div>


        <TabsContent value="mecha">
          <Tabs defaultValue="random" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
              <TabsTrigger value="random" className="py-3 text-sm md:text-base">
                <Dices className="mr-2 h-5 w-5" /> Random Generation
              </TabsTrigger>
              <TabsTrigger value="custom" className="py-3 text-sm md:text-base">
                <Sparkles className="mr-2 h-5 w-5" /> Custom Forge
              </TabsTrigger>
            </TabsList>
            <TabsContent value="random">
              <RandomForgeSection onMechaGenerated={handleMechaGenerated} />
            </TabsContent>
            <TabsContent value="custom">
              <ForgeForm onMechaGenerated={handleMechaGenerated} />
            </TabsContent>
          </Tabs>
        </TabsContent>

        <TabsContent value="pilot">
           <Tabs defaultValue="random" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
              <TabsTrigger value="random" className="py-3 text-sm md:text-base">
                <UserRoundPlus className="mr-2 h-5 w-5" /> Random Recruitment
              </TabsTrigger>
              <TabsTrigger value="custom" className="py-3 text-sm md:text-base">
                <UserPlus className="mr-2 h-5 w-5" /> Custom Design
              </TabsTrigger>
            </TabsList>
            <TabsContent value="random">
              <RandomPilotForgeSection onPilotGenerated={handlePilotGenerated} />
            </TabsContent>
            <TabsContent value="custom">
              <CustomPilotForgeForm onPilotGenerated={handlePilotGenerated} />
            </TabsContent>
          </Tabs>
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
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint={`${lastGeneratedPilot.species.toLowerCase()} pilot GITS anime`}
                      />
                    </div>
                  )}
                  <CardTitle className="font-headline text-xl truncate text-accent">
                    {lastGeneratedPilot.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {lastGeneratedPilot.species} - {lastGeneratedPilot.pronouns}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0 space-y-2">
                  <p className="text-xs text-muted-foreground/90 italic line-clamp-2">
                    Trait: {lastGeneratedPilot.pilotTrait}
                  </p>
                  <div className="flex flex-col space-y-2 pt-2 border-t border-border/50 mt-2">
                    {!lastGeneratedPilot.voiceLines?.signaturePhraseAudioUrl ? (
                      <Button onClick={() => handleGeneratePilotVoices()} disabled={isLoadingPilotVoices} className="w-full bg-accent/80 hover:bg-accent/70 text-accent-foreground text-xs py-2 h-auto" size="sm">
                        {isLoadingPilotVoices ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                        Generate Voice Audio
                      </Button>
                    ) : (
                      <div className="text-xs space-y-1">
                        <p><strong>Phrase Audio:</strong> <span className="text-muted-foreground italic">Ready</span></p>
                         <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-1 text-xs py-1 h-auto border-accent/50 text-accent hover:bg-accent/10 hover:text-accent-foreground"
                          onClick={() => playAudio(lastGeneratedPilot.voiceLines?.signaturePhraseAudioUrl)}
                         >
                          <PlayCircle className="mr-1 h-3 w-3"/> Play Phrase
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

      {isClient && (
        <section className="mt-12">
          <h2 className="font-headline text-2xl md:text-3xl font-semibold mb-6 flex items-center">
            <GalleryHorizontal className="mr-3 h-7 w-7 text-primary" /> Forge Gallery
          </h2>
          {galleryItems.length === 0 ? (
            <Card className="bg-card/70 backdrop-blur-md">
              <CardContent className="p-6 text-center">
                <p className="text-muted-foreground">Your forge gallery is empty. Create some Mechas and Pilots to see them here!</p>
              </CardContent>
            </Card>
          ) : (
            <ScrollArea className="w-full">
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-4">
                    {galleryItems.map((item) => {
                    if ('coreClass' in item) { 
                        return (
                        <MechaCard
                            key={`gallery-mecha-${item.id}`}
                            mecha={item as Mecha}
                            onViewDetails={viewMechaDetails}
                            className="w-full flex-shrink-0" 
                        />
                        );
                    } else if ('species' in item) { 
                        return (
                        <PilotCard
                            key={`gallery-pilot-${item.id}`}
                            pilot={item as Pilot}
                            onViewDetails={viewPilotDetails}
                            className="w-full flex-shrink-0"
                        />
                        );
                    }
                    return null;
                    })}
                </div>
            </ScrollArea>
          )}
        </section>
      )}


      {lastGeneratedMecha && isMechaSheetOpen && (
        <MechaDetailsSheet
          mecha={lastGeneratedMecha}
          isOpen={isMechaSheetOpen}
          onOpenChange={(open) => {
            setIsMechaSheetOpen(open);
            if (!open) {
                if(audioPlayer) audioPlayer.pause();
            }
          }}
        />
      )}
      {lastGeneratedPilot && isPilotSheetOpen && ( 
        <PilotDetailsSheet
          pilot={lastGeneratedPilot}
          isOpen={isPilotSheetOpen}
          onOpenChange={(open) => {
            setIsPilotSheetOpen(open);
            if(!open && audioPlayer) audioPlayer.pause();
          }}
          onGenerateVoiceLines={async () => { 
            if (lastGeneratedPilot) {
              const updatedPilotResult = await handleGeneratePilotVoices(lastGeneratedPilot);
              return updatedPilotResult; 
            }
          }} 
          isLoadingVoiceLines={isLoadingPilotVoices} 
        />
      )}
    </div>
  );
}
