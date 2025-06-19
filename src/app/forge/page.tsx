
"use client";

import { useState, useTransition, useEffect, useCallback } from 'react';
import { Tabs, TabsContent } from '@/components/ui/tabs'; 
import { PageTitle } from '@/components/game/PageTitle';
import { Sparkles, Dices, Bot, User, UserPlus, UserRoundPlus, Loader2, Volume2, Eye, PlayCircle, HelpCircle, GalleryHorizontal } from 'lucide-react';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotCard } from '@/components/game/PilotCard'; 
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Mecha, Pilot, PilotSex } from '@/lib/types'; 
import { ForgeForm } from '@/components/game/ForgeForm';
import { RandomForgeSection } from '@/components/game/RandomForgeSection';
import { CustomPilotForgeForm } from '@/components/game/CustomPilotForgeForm';
import { RandomPilotForgeSection } from '@/components/game/RandomPilotForgeSection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; 
import Image from 'next/image'; 
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { generatePilotVoiceLines as callGeneratePilotVoiceLinesServerAction } from '@/lib/actions';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useBackgroundVideo } from '@/contexts/BackgroundVideoContext';
import { cn } from '@/lib/utils';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, limit, getDocs, doc, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const MAX_GALLERY_ITEMS = 12;
const PILOT_FORGE_VIDEO_URL = "https://indiemedia.llc/MechaSoul/bg3.mp4";
const MECHA_FORGE_VIDEO_URL = "https://indiemedia.llc/MechaSoul/bg1.mp4";

// For local storage immediate display (can be supplementary to Firestore)
const RECENTLY_FORGED_PILOTS_KEY = 'recentlyForgedPilots';
const LAST_FORGED_PILOT_KEY = 'lastForgedPilot';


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
  const [isLoadingGallery, setIsLoadingGallery] = useState(false);

  const { setOverrideVideoUrl } = useBackgroundVideo();

  useEffect(() => {
    setIsClient(true);
    if (forgeType === 'pilot') {
      setOverrideVideoUrl(PILOT_FORGE_VIDEO_URL);
    } else {
      setOverrideVideoUrl(MECHA_FORGE_VIDEO_URL);
    }

    return () => {
      setOverrideVideoUrl(null); 
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, []); 

  useEffect(() => {
    if (forgeType === 'pilot') {
      setOverrideVideoUrl(PILOT_FORGE_VIDEO_URL);
    } else {
      setOverrideVideoUrl(MECHA_FORGE_VIDEO_URL);
    }
  }, [forgeType, setOverrideVideoUrl]);

  const firestoreTimestampToDate = (timestamp: Timestamp | any): Date | null => {
    if (timestamp && typeof timestamp.toDate === 'function') {
      return timestamp.toDate();
    }
    return null;
  };

  const loadGalleryItems = useCallback(async () => {
    if (typeof window === 'undefined' || !db) return;
    setIsLoadingGallery(true);
    try {
      const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(Math.ceil(MAX_GALLERY_ITEMS / 2)));
      const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), orderBy("createdAt", "desc"), limit(Math.floor(MAX_GALLERY_ITEMS / 2)));

      const mechaSnapshots = await getDocs(mechasQuery);
      const pilotSnapshots = await getDocs(pilotsQuery);

      const mechas: Mecha[] = mechaSnapshots.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as Mecha));
      const pilots: Pilot[] = pilotSnapshots.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as Pilot));
      
      let displayItems: (Mecha | Pilot)[] = [];
      let mIndex = 0, pIndex = 0;
      while(displayItems.length < MAX_GALLERY_ITEMS && (mIndex < mechas.length || pIndex < pilots.length)) {
          if (mIndex < mechas.length) displayItems.push(mechas[mIndex++]);
          if (displayItems.length < MAX_GALLERY_ITEMS && pIndex < pilots.length) displayItems.push(pilots[pIndex++]);
      }
      
      setGalleryItems(displayItems.slice(0, MAX_GALLERY_ITEMS));
    } catch (error) {
      console.error("Error loading gallery items from Firestore:", error);
      toast({ variant: "destructive", title: "Error Loading Gallery", description: "Could not fetch recent creations." });
      // Fallback to localStorage if Firestore fails for gallery
      const storedMechasRaw = localStorage.getItem('recentlyForgedMechas');
      const storedPilotsRaw = localStorage.getItem(RECENTLY_FORGED_PILOTS_KEY);
      let localMechas: Mecha[] = [];
      let localPilots: Pilot[] = [];
      if (storedMechasRaw) try { localMechas = JSON.parse(storedMechasRaw); } catch(e) {/*ignore*/}
      if (storedPilotsRaw) try { localPilots = JSON.parse(storedPilotsRaw); } catch(e) {/*ignore*/}
      setGalleryItems([...localMechas.slice(0, Math.ceil(MAX_GALLERY_ITEMS / 2)), ...localPilots.slice(0, Math.floor(MAX_GALLERY_ITEMS / 2))].slice(0, MAX_GALLERY_ITEMS));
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
    setLastGeneratedMecha(newMecha);
    setLastGeneratedPilot(null); 
    setIsMechaSheetOpen(true);
    setIsPilotSheetOpen(false);
    loadGalleryItems(); // Refresh gallery from Firestore
  };

  const handlePilotGenerated = (newPilot: Pilot) => {
    setLastGeneratedPilot(newPilot);
    setLastGeneratedMecha(null); 
    setIsPilotSheetOpen(false); 
    setIsMechaSheetOpen(false);
    loadGalleryItems(); // Refresh gallery from Firestore
  };

  const viewMechaDetails = (mecha: Mecha) => {
    setLastGeneratedMecha(mecha);
    setIsMechaSheetOpen(true);
  };

  const viewPilotDetails = (pilot: Pilot) => { 
    setLastGeneratedPilot(pilot);
    setIsPilotSheetOpen(true);
  };

 const handleGeneratePilotVoices = async (pilotInput?: Pilot | null): Promise<Pilot | undefined> => {
    const targetPilot = pilotInput || lastGeneratedPilot;
    if (!targetPilot) return undefined;

    let updatedPilotWithAudio: Pilot | undefined;

    return new Promise((resolve, reject) => {
      startPilotVoicesTransition(async () => {
        try {
          const result = await callGeneratePilotVoiceLinesServerAction({
            pilotName: targetPilot.name,
            pilotSpecies: targetPilot.species,
            pilotSex: targetPilot.sex,
            pilotDescription: targetPilot.backstory || "A skilled pilot.",
          });
          
          updatedPilotWithAudio = { ...targetPilot, voiceLines: result, updatedAt: serverTimestamp() };
          
          // Update Firestore document
          const pilotDocRef = doc(db, PILOT_COLLECTION_NAME, targetPilot.id);
          await updateDoc(pilotDocRef, { voiceLines: result, updatedAt: serverTimestamp() });

          // Update component state
          if (lastGeneratedPilot && lastGeneratedPilot.id === updatedPilotWithAudio.id) {
              setLastGeneratedPilot(updatedPilotWithAudio);
          }
          
          // Update localStorage for immediate UI consistency (can be supplementary)
          const clientSideUpdatedPilot = { ...targetPilot, voiceLines: result }; // Use client-side version for localStorage
          localStorage.setItem(LAST_FORGED_PILOT_KEY, JSON.stringify(clientSideUpdatedPilot));
          
          const recentPilotsRaw = localStorage.getItem(RECENTLY_FORGED_PILOTS_KEY);
          if (recentPilotsRaw) {
              try {
                  let recentPilotsList = JSON.parse(recentPilotsRaw) as Pilot[];
                  const index = recentPilotsList.findIndex(p => p.id === clientSideUpdatedPilot.id);
                  if (index !== -1) {
                      recentPilotsList[index] = clientSideUpdatedPilot;
                  } else {
                      recentPilotsList.unshift(clientSideUpdatedPilot);
                  }
                  localStorage.setItem(RECENTLY_FORGED_PILOTS_KEY, JSON.stringify(recentPilotsList.slice(0, 15)));
              } catch (e) { console.error("Error updating recentPilots in localStorage", e); }
          }
          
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


  return (
    <div className="space-y-8">
      <PageTitle 
        title={forgeType === 'mecha' ? "Mecha Forge" : "Pilot Hangar"}
        subtitle={getForgeSubtitle()}
        icon={getForgeIcon()}
      />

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
                  <CardHeader className="text-sm text-muted-foreground p-0">
                    {lastGeneratedPilot.species} - {lastGeneratedPilot.sex} {lastGeneratedPilot.pronouns ? `(${lastGeneratedPilot.pronouns})` : ''}
                  </CardHeader>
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

      {isClient && (
        <section className="mt-12">
          <h2 className="font-headline text-2xl md:text-3xl font-semibold mb-6 flex items-center">
            <GalleryHorizontal className="mr-3 h-7 w-7 text-primary" /> Global Forge Gallery (Live from Cloud)
          </h2>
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
          onOpenChange={(open) => { // No updatedPilot directly from PilotDetailsSheet in this version
            setIsPilotSheetOpen(open);
            if(!open && audioPlayer) audioPlayer.pause();
            // If pilot voice lines were generated, lastGeneratedPilot state might have been updated internally
            // Re-fetch from local state or localStorage if necessary, or ensure onGenerateVoiceLines updates it
            if (open && lastGeneratedPilot?.id) { // Re-fetch pilot on open to ensure freshness
                const localPilotRaw = localStorage.getItem(LAST_FORGED_PILOT_KEY);
                if (localPilotRaw) {
                    try {
                        const localPilot = JSON.parse(localPilotRaw) as Pilot;
                        if (localPilot.id === lastGeneratedPilot.id) {
                            setLastGeneratedPilot(localPilot);
                        }
                    } catch(e) { /* ignore */ }
                }
            }
            loadGalleryItems(); // Refresh gallery on close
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
    
