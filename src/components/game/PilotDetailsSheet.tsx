
"use client";

import type { Pilot, PilotVoiceLinesOutput } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { UserCircle, Volume2, Loader2, Sparkles, Binary, Users2, Brain } from 'lucide-react';
import { useToast } from '@/hooks/use-toast'; // Re-added useToast as it might be used internally later or by consuming components.

interface PilotDetailsSheetProps {
  pilot: Pilot | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onGenerateVoiceLines: () => Promise<void>; // To allow triggering voice generation from sheet
  isLoadingVoiceLines: boolean;
}

export function PilotDetailsSheet({ pilot, isOpen, onOpenChange, onGenerateVoiceLines, isLoadingVoiceLines }: PilotDetailsSheetProps) {
  const { toast } = useToast(); // Keep for potential future use within the sheet

  if (!pilot) return null;

  const speciesIcon = () => {
    switch(pilot.species) {
      case 'Human': return <Users2 size={18} className="text-blue-400" />;
      case 'Alien Humanoid': return <Brain size={18} className="text-green-400" />;
      case 'AI Construct': return <Binary size={18} className="text-purple-400" />;
      default: return <UserCircle size={18} />;
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden mb-4 border border-border">
              <Image
                src={pilot.avatarUrl || "https://placehold.co/300x375.png"}
                alt={pilot.name}
                layout="fill"
                objectFit="cover"
                data-ai-hint={`${pilot.species.toLowerCase()} pilot portrait GITS anime`}
              />
            </div>
            <SheetTitle className="font-headline text-3xl text-accent">{pilot.name}</SheetTitle>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2">
              {speciesIcon()} {pilot.species} {pilot.pronouns ? `(${pilot.pronouns})` : ''}
            </SheetDescription>
          </SheetHeader>
          
          <div className="px-6 pb-6 space-y-6">
            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground flex items-center gap-2">
                <Sparkles size={18} className="text-yellow-400" /> Pilot Trait
              </h4>
              <p className="text-sm text-muted-foreground italic">{pilot.pilotTrait}</p>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground">Backstory</h4>
              <p className="text-sm text-muted-foreground">{pilot.backstory || "No detailed backstory available."}</p>
            </div>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground">Audio Profile (Pilot)</h4>
              {!pilot.voiceLines && (
                <Button onClick={onGenerateVoiceLines} disabled={isLoadingVoiceLines} className="w-full bg-accent hover:bg-accent/90">
                  {isLoadingVoiceLines ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                  Generate Voice Profile
                </Button>
              )}
              {pilot.voiceLines && (
                <div className="space-y-2 text-sm">
                  <p><strong>Phrase:</strong> <span className="text-muted-foreground italic">"{pilot.voiceLines.signaturePhrase}"</span></p>
                  <p><strong>Selection:</strong> <span className="text-muted-foreground italic">"{pilot.voiceLines.selectionQuote}"</span></p>
                  <p><strong>Damage:</strong> <span className="text-muted-foreground italic">"{pilot.voiceLines.damageQuote}"</span></p>
                  <p><strong>Victory:</strong> <span className="text-muted-foreground italic">"{pilot.voiceLines.victoryQuote}"</span></p>
                  <p><strong>Comms Effect:</strong> <span className="text-muted-foreground">{pilot.voiceLines.commsEffectDescription}</span></p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2" 
                    onClick={() => {
                      if (pilot.voiceLines?.signaturePhrase) {
                        alert(`Simulating Playback for ${pilot.name}:\n"${pilot.voiceLines.signaturePhrase}"`);
                      } else {
                        alert("No signature phrase generated yet.");
                      }
                    }}
                  >
                    <Volume2 className="mr-2 h-4 w-4"/> Test Signature Phrase
                  </Button>
                </div>
              )}
            </div>
            
          </div>
        </ScrollArea>
        <SheetFooter className="p-6 border-t bg-background">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full">Close</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

