
"use client";

import type { Pilot } from '@/lib/types'; // PilotVoiceLinesOutput is part of Pilot type
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { UserCircle, Volume2, Loader2, Sparkles, Binary, Users2, Brain, PlayCircle, FileText, VolumeX } from 'lucide-react'; // Added VolumeX
import { useToast } from '@/hooks/use-toast'; 
import { useState, useEffect } from 'react';

interface PilotDetailsSheetProps {
  pilot: Pilot | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onGenerateVoiceLines: (pilotId: string) => Promise<Pilot | undefined | void>; // Allow returning updated pilot
  isLoadingVoiceLines: boolean; // This prop will become unused or represent a "feature offline" state
}

export function PilotDetailsSheet({ pilot: initialPilot, isOpen, onOpenChange, onGenerateVoiceLines, isLoadingVoiceLines }: PilotDetailsSheetProps) {
  const { toast } = useToast(); 
  const [currentPilot, setCurrentPilot] = useState<Pilot | null>(initialPilot);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    setCurrentPilot(initialPilot ? { ...initialPilot, voiceLines: initialPilot.voiceLines || undefined } : null);
  }, [initialPilot]);

  useEffect(() => {
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [audioPlayer, isOpen]);

  const handleGenerateLines = async () => {
    // AI Voice Generation is disabled
    toast({
        variant: "default",
        title: "Feature Offline",
        description: "AI Voice Generation for Pilots is currently unavailable."
    });
    // if (!currentPilot) return;
    // const updatedPilot = await onGenerateVoiceLines(currentPilot.id);
    // if (updatedPilot) {
    //   setCurrentPilot(updatedPilot as Pilot); 
    // }
  };
  
  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) {
      audioPlayer.pause();
    }
    if (audioUrl && audioUrl !== '') { // Check if URL is not empty
      const newAudio = new Audio(audioUrl);
      setAudioPlayer(newAudio);
      newAudio.play().catch(e => {
        console.error("Error playing audio:", e);
        toast({ variant: "destructive", title: "Playback Error", description: "Could not play audio."});
      });
    } else {
       toast({ variant: "default", title: "No Audio Available", description: "Audio for this narrative is not available."});
    }
  };


  if (!currentPilot) return null;

  const speciesIcon = () => {
    switch(currentPilot.species) {
      case 'Human': return <Users2 size={18} className="text-blue-400" />;
      case 'Alien Humanoid': return <Brain size={18} className="text-green-400" />;
      case 'AI Construct': return <Binary size={18} className="text-purple-400" />;
      default: return <UserCircle size={18} />;
    }
  };

  const pilotSpeciesHint = currentPilot.species.toLowerCase().split(' ')[0];
  const hasActualAudio = currentPilot.voiceLines && currentPilot.voiceLines.pilotNarrativeAudioUrl;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
        onOpenChange(open);
        if(!open && audioPlayer) audioPlayer.pause();
    }}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden mb-4 border border-border">
              <Image
                src={currentPilot.avatarUrl || "https://placehold.co/300x375.png"}
                alt={currentPilot.name}
                fill
                style={{objectFit:"cover"}}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                data-ai-hint={`${pilotSpeciesHint} pilot`}
              />
            </div>
            <SheetTitle className="font-headline text-3xl text-accent">{currentPilot.name}</SheetTitle>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2">
              {speciesIcon()} {currentPilot.species} {currentPilot.pronouns ? `(${currentPilot.pronouns})` : ''}
            </SheetDescription>
          </SheetHeader>
          
          <div className="px-6 pb-6 space-y-6">
            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground flex items-center gap-2">
                <Sparkles size={18} className="text-yellow-400" /> Pilot Trait
              </h4>
              <p className="text-sm text-muted-foreground italic">{currentPilot.pilotTrait}</p>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground">Backstory</h4>
              <p className="text-sm text-muted-foreground">{currentPilot.backstory || "No detailed backstory available."}</p>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground flex items-center gap-2"><Volume2 size={18}/> Audio Profile (Pilot Narrative)</h4>
              <Button onClick={handleGenerateLines} disabled className="w-full bg-accent hover:bg-accent/90"> {/* Disabled */}
                {/* isLoadingVoiceLines prop is now effectively unused here */}
                {/* {isLoadingVoiceLines ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <VolumeX className="mr-2 h-4 w-4" />} */}
                <VolumeX className="mr-2 h-4 w-4" />
                AI Voice Generation Offline
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-2">Pilot narrative synthesis is currently unavailable.</p>
              
              {currentPilot.voiceLines && hasActualAudio && (
                <div className="space-y-2 text-sm mt-3">
                   {currentPilot.voiceLines.pilotNarrativeAudioUrl && (
                    <div className="flex items-center justify-between">
                        <p><strong>Pilot Narrative</strong></p>
                        <Button variant="outline" size="sm" onClick={() => playAudio(currentPilot.voiceLines?.pilotNarrativeAudioUrl)}><PlayCircle className="mr-2 h-4 w-4"/> Play</Button>
                    </div>
                  )}
                  {currentPilot.voiceLines.commsEffectDescription && (
                     <p>
                        <strong>Comms Effect (Desc):</strong> 
                        <span className="text-muted-foreground italic ml-1">{currentPilot.voiceLines.commsEffectDescription}</span>
                     </p>
                  )}
                </div>
              )}
            </div>
            
          </div>
        </ScrollArea>
        <SheetFooter className="p-6 border-t bg-background">
          <Button variant="outline" onClick={() => {
            onOpenChange(false);
            if (audioPlayer) audioPlayer.pause();
          }} className="w-full">Close</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
