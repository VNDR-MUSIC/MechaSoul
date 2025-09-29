
"use client";

import type { Pilot, PilotSex } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { UserCircle, Volume2, Loader2, Sparkles, Binary, Users2, Brain, PlayCircle, VenetianMask, UserSquare2, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast'; 
import { useState, useEffect, useTransition } from 'react';
import { ImagePlaceholder } from './ImagePlaceholder';
import { generatePilotVoiceLines } from '@/lib/actions';
import { db } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp, type Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { DownloadAssetModal } from './DownloadAssetModal';
import { useIsMobile } from '@/hooks/use-mobile';


const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';

interface PilotDetailsSheetProps {
  pilot: Pilot | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean, updatedPilot?: Pilot) => void;
}

export function PilotDetailsSheet({ pilot: initialPilot, isOpen, onOpenChange }: PilotDetailsSheetProps) {
  const { toast } = useToast(); 
  const [currentPilot, setCurrentPilot] = useState<Pilot | null>(initialPilot);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [isLoadingVoiceLines, startVoiceLinesTransition] = useTransition();
  const { user } = useAuth();
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const isMobile = useIsMobile();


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
    if (!currentPilot || !db) return;

    startVoiceLinesTransition(async () => {
      try {
        const result = await generatePilotVoiceLines({
          pilotName: currentPilot.name,
          pilotSpecies: currentPilot.species,
          pilotSex: currentPilot.sex,
          pilotDescription: currentPilot.backstory || "A skilled pilot.",
        });
        
        const updatedData = {
          voiceLines: {
            pilotNarrativeAudioUrl: result.pilotNarrativeAudioUrl,
            commsEffectDescription: result.commsEffectDescription,
          },
          updatedAt: serverTimestamp(),
        };

        const pilotDocRef = doc(db, PILOT_COLLECTION_NAME, currentPilot.id);
        await updateDoc(pilotDocRef, updatedData);

        const updatedPilotForState = { ...currentPilot, voiceLines: updatedData.voiceLines };
        setCurrentPilot(updatedPilotForState);
        onOpenChange(isOpen, updatedPilotForState); // Pass back updated data

        toast({ title: "Pilot Narrative Audio Generated!", description: `${currentPilot.name}'s story is ready.` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Pilot Audio", description: (error as Error).message });
      }
    });
  };
  
  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) {
      audioPlayer.pause();
    }
    if (audioUrl && audioUrl !== '') {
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
  
  const sexDisplayIcon = (sex?: Pilot['sex']) => { // Made sex optional
    switch(sex) {
      case 'Male': return <UserSquare2 size={16} className="text-sky-400" />;
      case 'Female': return <UserSquare2 size={16} className="text-pink-400" />;
      case 'Non-binary': return <VenetianMask size={16} className="text-teal-400" />;
      case 'Unspecified': return <UserCircle size={16} className="text-gray-400" />;
      default: return <UserCircle size={16} />;
    }
  };

  const pilotSpeciesHint = (currentPilot.species || 'unknown').toLowerCase().split(' ')[0];
  const pilotSexHint = (currentPilot.sex || 'unknown').toLowerCase();
  const dataAiHint = `${pilotSpeciesHint} ${pilotSexHint} pilot GITS anime`;
  const hasActualAudio = currentPilot.voiceLines && currentPilot.voiceLines.pilotNarrativeAudioUrl;
  const shouldUsePlaceholderImage = !currentPilot.avatarUrl || currentPilot.avatarUrl.includes('placehold.co');
  const isOwner = user && user.uid === currentPilot.userId;

  return (
    <>
    <Sheet open={isOpen} onOpenChange={(open) => {
        onOpenChange(open);
        if(!open && audioPlayer) audioPlayer.pause();
    }}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden mb-4 border border-border group">
              {shouldUsePlaceholderImage ? (
                <ImagePlaceholder iconType="pilot" dataAiHint={dataAiHint} />
              ) : (
                <Image
                  src={currentPilot.avatarUrl!}
                  alt={currentPilot.name}
                  fill
                  style={{objectFit:"cover"}}
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="pointer-events-none"
                  data-ai-hint={dataAiHint}
                />
              )}
               {isOwner && !isMobile && (
                <Button variant="ghost" size="icon" className="absolute bottom-2 right-2 h-8 w-8 bg-black/50 text-white/80 hover:bg-black/70 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => setIsDownloadModalOpen(true)}>
                    <Download size={16} />
                </Button>
               )}
            </div>
            <SheetTitle className="font-headline text-3xl text-accent">{currentPilot.name}</SheetTitle>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1.5">{speciesIcon()} {currentPilot.species}</span>
              <span className="text-muted-foreground/50 mx-1">|</span>
              <span className="flex items-center gap-1.5">{sexDisplayIcon(currentPilot.sex)} {currentPilot.sex || 'N/A'}</span>
              {currentPilot.pronouns && <span className="text-sm text-muted-foreground/80">({currentPilot.pronouns})</span>}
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
              <ScrollArea className="h-28 pr-3">
                 <p className="text-sm text-muted-foreground">{currentPilot.backstory || "No detailed backstory available."}</p>
              </ScrollArea>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground flex items-center gap-2"><Volume2 size={18}/> Audio Profile (Pilot Narrative)</h4>
              {!currentPilot.voiceLines?.pilotNarrativeAudioUrl ? (
                <Button onClick={handleGenerateLines} disabled={isLoadingVoiceLines || !isOwner} className="w-full bg-accent hover:bg-accent/90">
                  {isLoadingVoiceLines ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                  Generate Narrative Audio
                </Button>
              ) : (
                 <p className="text-xs text-muted-foreground text-center mt-1">Pilot audio generated.</p>
              )}
              {!isOwner && <p className="text-xs text-center text-muted-foreground mt-1">Only the owner can generate audio.</p>}
              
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
    {currentPilot && isOwner && (
         <DownloadAssetModal
            isOpen={isDownloadModalOpen}
            onOpenChange={setIsDownloadModalOpen}
            assetId={currentPilot.id}
            assetName={currentPilot.name}
            assetImageUrl={currentPilot.avatarUrl}
            assetType="Pilot"
        />
    )}
    </>
  );
}
