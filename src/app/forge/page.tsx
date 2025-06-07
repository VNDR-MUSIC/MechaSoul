
"use client";

import { useState, useTransition, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PageTitle } from '@/components/game/PageTitle';
import { Sparkles, Dices, Bot, User, UserPlus, UserRoundPlus, Loader2, Volume2, Eye, PlayCircle, HelpCircle } from 'lucide-react';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import type { Mecha, Pilot, PilotVoiceLinesOutput } from '@/lib/types';
import { ForgeForm } from '@/components/game/ForgeForm';
import { RandomForgeSection } from '@/components/game/RandomForgeSection';
import { CustomPilotForgeForm } from '@/components/game/CustomPilotForgeForm';
import { RandomPilotForgeSection } from '@/components/game/RandomPilotForgeSection';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useToast } from "@/hooks/use-toast";
import { generatePilotVoiceLines as callGeneratePilotVoiceLines } from '@/lib/actions';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

export default function ForgePage() {
  const [forgeType, setForgeType] = useState<'mecha' | 'pilot'>('mecha');
  const [lastGeneratedMecha, setLastGeneratedMecha] = useState<Mecha | null>(null);
  const [lastGeneratedPilot, setLastGeneratedPilot] = useState<Pilot | null>(null);
  
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const [isLoadingPilotVoices, startPilotVoicesTransition] = useTransition();
  const { toast } = useToast();
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Cleanup audio player on component unmount
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [audioPlayer]);

  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) {
      audioPlayer.pause(); // Stop any currently playing audio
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
    // Note: lastForgedMecha is saved to localStorage within ForgeForm/RandomForgeSection
  };

  const handlePilotGenerated = (newPilot: Pilot) => {
    // Ensure voiceLines is undefined initially as they are generated separately
    const pilotForState = { ...newPilot, voiceLines: undefined };
    setLastGeneratedPilot(pilotForState);
    localStorage.setItem('lastForgedPilot', JSON.stringify(pilotForState)); // Save initial pilot
    setLastGeneratedMecha(null); 
    setIsPilotSheetOpen(false); 
    setIsMechaSheetOpen(false);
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
            localStorage.setItem('lastForgedPilot', JSON.stringify(updatedPilotWithAudio)); // Update localStorage with voice lines
        }
        
        toast({ title: "Pilot Voice Audio Generated!", description: `${targetPilot.name} is ready to communicate!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Pilot Audio", description: (error as Error).message });
        updatedPilotWithAudio = undefined; // Ensure it's undefined on error
      }
    });
     return updatedPilotWithAudio; // This will be a promise that resolves after transition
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

      <Tabs value={forgeType} onValueChange={(value) => setForgeType(value as 'mecha' | 'pilot')} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-1/2 mx-auto mb-8">
          <TabsTrigger 
            value="mecha" 
            className="py-3 text-base transition-all duration-200 ease-out data-[state=inactive]:opacity-70 data-[state=active]:opacity-100 data-[state=active]:font-semibold data-[state=active]:bg-primary/20 data-[state=active]:text-primary data-[state=active]:shadow-lg data-[state=active]:shadow-primary/40 data-[state=active]:scale-105"
          >
            <Bot className="mr-2 h-5 w-5" /> Forge Mecha
          </TabsTrigger>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <TabsTrigger 
                  value="pilot" 
                  className="py-3 text-base transition-all duration-200 ease-out data-[state=inactive]:opacity-70 data-[state=active]:opacity-100 data-[state=active]:font-semibold data-[state=active]:bg-accent/20 data-[state=active]:text-accent data-[state=active]:shadow-lg data-[state=active]:shadow-accent/30 data-[state=active]:scale-105"
                >
                  <User className="mr-2 h-5 w-5" /> Forge Pilot
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="max-w-xs text-sm">
                  <HelpCircle className="inline h-4 w-4 mr-1 relative -top-px text-accent" />
                  Pilots add unique traits, backstory, and voice lines. They can enhance Mecha performance or unlock special interactions in future gameplay.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </TabsList>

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
              // The PilotDetailsSheet will receive the updated pilot through its props if re-rendered
              // or manage its own state based on the promise.
              // For now, we rely on setLastGeneratedPilot to update the prop.
              return updatedPilotResult; 
            }
          }} 
          isLoadingVoiceLines={isLoadingPilotVoices} 
        />
      )}
    </div>
  );
}

    