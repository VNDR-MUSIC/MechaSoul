
"use client";

import type { Mecha, CustomVoiceLinesOutput } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { Cpu, Shield, Zap, BarChartBig, Star, QrCode, Volume2, HelpCircle, CheckCircle, Loader2, AlertTriangle, UserCircle, Sparkles } from 'lucide-react';
import { useState, useTransition } from 'react';
import { generateVoiceLines } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { NftMintControls } from './NftMintControls';

interface MechaDetailsSheetProps {
  mecha: Mecha | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const rarityColors: Record<Mecha['rarity'], string> = {
  Common: 'bg-gray-500',
  Rare: 'bg-blue-500',
  Epic: 'bg-purple-500',
  Legendary: 'bg-orange-500',
  Mythic: 'bg-red-600',
  Oni: 'bg-black text-red-400 border border-red-500',
  "Founder's Legacy": 'bg-gradient-to-br from-purple-700 via-indigo-600 to-purple-800 text-yellow-300 border-2 border-yellow-400 shadow-lg hover:from-purple-600 hover:to-purple-700',
};


export function MechaDetailsSheet({ mecha, isOpen, onOpenChange }: MechaDetailsSheetProps) {
  const [voiceLines, setVoiceLines] = useState<CustomVoiceLinesOutput | null>(mecha?.voiceLines || null);
  const [isLoadingVoiceLines, startVoiceLinesTransition] = useTransition();
  const { toast } = useToast();

  const handleGenerateVoiceLines = async () => {
    if (!mecha) return;
    startVoiceLinesTransition(async () => {
      try {
        const result = await generateVoiceLines({ mechaDescription: mecha.description, battleCrySuggestion: `A mighty roar for ${mecha.name}!` });
        setVoiceLines(result);
        if (mecha) { 
          mecha.voiceLines = result; 
        }
        toast({ title: "Voice Lines Generated!", description: `${mecha.name} is ready to speak!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error", description: (error as Error).message });
      }
    });
  };

  const handleTestBattleCry = () => {
    if (!mecha) return;
    const currentLines = voiceLines || mecha.voiceLines;
    if (currentLines?.battleCry) {
      toast({
        title: "Simulating Audio Playback",
        description: `Playing battle cry for ${mecha.name}: "${currentLines.battleCry}"`,
      });
      console.log(`Simulating ElevenLabs playback for Mecha ${mecha.name}: "${currentLines.battleCry}"`);
    } else {
      toast({
        variant: "default",
        title: "No Voice Line",
        description: `No battle cry generated yet for ${mecha.name}. Try generating voice lines.`,
      });
    }
  };

  if (!mecha) return null;

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-video w-full rounded-lg overflow-hidden mb-4">
              <Image
                src={mecha.imageUrl || "https://placehold.co/400x225.png"}
                alt={mecha.name}
                layout="fill"
                objectFit="cover"
                data-ai-hint="mecha detail GITS"
              />
              <Badge 
                className={`absolute top-2 right-2 text-sm font-bold ${rarityColors[mecha.rarity] || 'bg-gray-500'} text-white`}
              >
                {mecha.rarity}
              </Badge>
            </div>
            <SheetTitle className="font-headline text-3xl text-primary">{mecha.name}</SheetTitle>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2">
              <Cpu size={18} /> {mecha.coreClass}
            </SheetDescription>
          </SheetHeader>
          
          <div className="px-6 pb-6 space-y-6">
            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground">Description</h4>
              <p className="text-sm text-muted-foreground">{mecha.description}</p>
            </div>

            {mecha.pilot && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-lg mb-3 text-foreground flex items-center gap-2">
                    <UserCircle size={20} className="text-accent" /> Pilot Information
                  </h4>
                  <div className="flex items-start gap-4">
                    {mecha.pilot.avatarUrl && (
                      <Image
                        src={mecha.pilot.avatarUrl}
                        alt={mecha.pilot.name}
                        width={80}
                        height={80}
                        className="rounded-md border"
                        data-ai-hint={`${mecha.pilot.species.toLowerCase()} pilot GITS anime`}
                      />
                    )}
                    <div className="text-sm space-y-1">
                      <p><strong>Name:</strong> <span className="text-muted-foreground">{mecha.pilot.name}</span></p>
                      <p><strong>Species:</strong> <span className="text-muted-foreground">{mecha.pilot.species}</span></p>
                      {mecha.pilot.pronouns && <p><strong>Pronouns:</strong> <span className="text-muted-foreground">{mecha.pilot.pronouns}</span></p>}
                      {mecha.pilot.pilotTrait && (
                        <p className="flex items-start">
                          <Sparkles size={16} className="mr-1.5 text-yellow-400 shrink-0 mt-0.5" />
                          <strong>Trait:</strong> <span className="text-muted-foreground italic ml-1">{mecha.pilot.pilotTrait}</span>
                        </p>
                      )}
                      {mecha.pilot.backstory && <p><strong>Bio:</strong> <span className="text-muted-foreground italic">{mecha.pilot.backstory}</span></p>}
                    </div>
                  </div>
                </div>
              </>
            )}

            {mecha.stats && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-lg mb-3 text-foreground">Base Stats</h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck'] as const).map(statKey => (
                      <div key={statKey} className="flex justify-between items-center text-sm">
                        <span className="flex items-center text-muted-foreground">
                          {statKey === 'Power' && <Zap size={16} className="mr-2 text-red-400" />}
                          {statKey === 'Armor' && <Shield size={16} className="mr-2 text-blue-400" />}
                          {statKey === 'Speed' && <BarChartBig size={16} className="mr-2 text-green-400" />}
                          {statKey === 'SyncRate' && <HelpCircle size={16} className="mr-2 text-yellow-400" />}
                          {statKey === 'Luck' && <Star size={16} className="mr-2 text-purple-400" />}
                          {statKey}:
                        </span>
                        <span className="font-medium text-foreground">{mecha.stats?.[statKey.toLowerCase() as keyof Mecha['stats']]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground">Audio Profile (Mecha)</h4>
              {!voiceLines && !mecha.voiceLines && (
                <Button onClick={handleGenerateVoiceLines} disabled={isLoadingVoiceLines} className="w-full bg-accent hover:bg-accent/90">
                  {isLoadingVoiceLines ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                  Generate Mecha Voice Lines
                </Button>
              )}
              {(voiceLines || mecha.voiceLines) && (
                <div className="space-y-2 text-sm">
                  <p><strong>Battle Cry:</strong> <span className="text-muted-foreground">{(voiceLines || mecha.voiceLines)?.battleCry}</span></p>
                  <p><strong>Weapon Sound:</strong> <span className="text-muted-foreground">{(voiceLines || mecha.voiceLines)?.weaponSound}</span></p>
                  <p><strong>On Hit:</strong> <span className="text-muted-foreground">{(voiceLines || mecha.voiceLines)?.voiceLineOnHit}</span></p>
                  <p><strong>On Miss:</strong> <span className="text-muted-foreground">{(voiceLines || mecha.voiceLines)?.voiceLineOnMiss}</span></p>
                  <p><strong>On Defend:</strong> <span className="text-muted-foreground">{(voiceLines || mecha.voiceLines)?.voiceLineOnDefend}</span></p>
                   <Button 
                     variant="outline" 
                     size="sm" 
                     className="mt-2" 
                     onClick={handleTestBattleCry}
                    >
                    <Volume2 className="mr-2 h-4 w-4"/> Test Battle Cry
                  </Button>
                </div>
              )}
            </div>

            <Separator />
            
            <NftMintControls mecha={mecha} />

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground">QR Code</h4>
              <div className="flex justify-center p-2 bg-white rounded-md w-32 h-32 mx-auto">
                <Image
                  src={mecha.qrCodeUrl || "https://placehold.co/128x128.png"}
                  alt={`${mecha.name} QR Code`}
                  width={128}
                  height={128}
                  data-ai-hint="qr code"
                />
              </div>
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
