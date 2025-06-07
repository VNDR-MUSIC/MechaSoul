
"use client";

import type { Mecha, CustomVoiceLinesOutput } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { Cpu, Shield, Zap, BarChartBig, Star, QrCode, Volume2, HelpCircle, CheckCircle, Loader2, AlertTriangle, UserCircle, Sparkles, PlayCircle, FileText, BookOpen, Twitter, ClipboardCopy } from 'lucide-react';
import { useState, useTransition, useEffect } from 'react';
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
  const [currentMecha, setCurrentMecha] = useState<Mecha | null>(mecha);
  const [isLoadingVoiceLines, startVoiceLinesTransition] = useTransition();
  const { toast } = useToast();
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    setCurrentMecha(mecha);
  }, [mecha]);
  
  useEffect(() => {
    // Cleanup audio player on component unmount or when modal closes
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [audioPlayer, isOpen]);


  const handleGenerateVoiceLines = async () => {
    if (!currentMecha) return;
    startVoiceLinesTransition(async () => {
      try {
        const result = await generateVoiceLines({ mechaDescription: currentMecha.description, battleCrySuggestion: `A mighty roar for ${currentMecha.name}!` });
        setCurrentMecha(prev => prev ? { ...prev, voiceLines: result } : null);
        toast({ title: "Voice Lines & Audio Generated!", description: `${currentMecha.name} is ready to speak!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Audio", description: (error as Error).message });
      }
    });
  };

  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) {
      audioPlayer.pause(); // Stop any currently playing audio
    }
    if (audioUrl) {
      const newAudio = new Audio(audioUrl);
      setAudioPlayer(newAudio); // Store new audio player instance
      newAudio.play().catch(e => {
        console.error("Error playing audio:", e);
        toast({ variant: "destructive", title: "Playback Error", description: "Could not play audio."});
      });
    } else {
      toast({ variant: "default", title: "No Audio", description: "No audio data available for this line."});
    }
  };

  const handleShareOnX = () => {
    if (!currentMecha) return;
    const text = `Check out my MechaSoul Bot: ${currentMecha.name}! Forged in the HyperForge Protocol.`;
    const url = window.location.href; // Assumes current page is shareable link for the Mecha
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank');
    toast({ title: "Sharing on X", description: "Opened X/Twitter in a new tab." });
  };

  const handleCopyLink = () => {
    if (!currentMecha) return;
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link Copied!", description: "Mecha profile link copied to clipboard." });
    }).catch(err => {
      console.error('Failed to copy: ', err);
      toast({ variant: "destructive", title: "Copy Failed", description: "Could not copy link to clipboard." });
    });
  };


  if (!currentMecha) return null;

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open && audioPlayer) audioPlayer.pause(); // Stop audio when sheet closes
    }}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden mb-4 border border-border">
              <Image
                src={currentMecha.imageUrl || "https://placehold.co/320x400.png"}
                alt={currentMecha.name}
                layout="fill"
                objectFit="cover"
                data-ai-hint="mecha detail GITS portrait"
              />
              <Badge 
                className={`absolute top-2 right-2 text-sm font-bold ${rarityColors[currentMecha.rarity] || 'bg-gray-500'} ${currentMecha.rarity !== "Founder's Legacy" ? "text-white" : ""}`}
              >
                {currentMecha.rarity}
              </Badge>
            </div>
            <SheetTitle className="font-headline text-3xl text-primary">{currentMecha.name}</SheetTitle>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2">
              <Cpu size={18} /> {currentMecha.coreClass}
            </SheetDescription>
          </SheetHeader>
          
          <div className="px-6 pb-6 space-y-6">
            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground flex items-center gap-2"><FileText size={18} /> Description</h4>
              <p className="text-sm text-muted-foreground">{currentMecha.description}</p>
            </div>

            {currentMecha.backstory && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-lg mb-2 text-foreground flex items-center gap-2"><BookOpen size={18} /> Backstory</h4>
                  <p className="text-sm text-muted-foreground">{currentMecha.backstory}</p>
                </div>
              </>
            )}

            {currentMecha.designPhilosophy && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-lg mb-2 text-foreground flex items-center gap-2"><Sparkles size={18} /> Design Philosophy</h4>
                  <p className="text-sm text-muted-foreground italic">{currentMecha.designPhilosophy}</p>
                </div>
              </>
            )}


            {currentMecha.pilot && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-lg mb-3 text-foreground flex items-center gap-2">
                    <UserCircle size={20} className="text-accent" /> Pilot Information
                  </h4>
                  <div className="flex items-start gap-4">
                    {currentMecha.pilot.avatarUrl && (
                      <Image
                        src={currentMecha.pilot.avatarUrl}
                        alt={currentMecha.pilot.name}
                        width={80}
                        height={100} // Adjusted for 4/5 aspect ratio to match pilot sheet if needed
                        className="rounded-md border object-cover aspect-[4/5]"
                        data-ai-hint={`${currentMecha.pilot.species.toLowerCase()} pilot GITS anime`}
                      />
                    )}
                    <div className="text-sm space-y-1">
                      <p><strong>Name:</strong> <span className="text-muted-foreground">{currentMecha.pilot.name}</span></p>
                      <p><strong>Species:</strong> <span className="text-muted-foreground">{currentMecha.pilot.species}</span></p>
                      {currentMecha.pilot.pronouns && <p><strong>Pronouns:</strong> <span className="text-muted-foreground">{currentMecha.pilot.pronouns}</span></p>}
                      {currentMecha.pilot.pilotTrait && (
                        <p className="flex items-start">
                          <Sparkles size={16} className="mr-1.5 text-yellow-400 shrink-0 mt-0.5" />
                          <strong>Trait:</strong> <span className="text-muted-foreground italic ml-1">{currentMecha.pilot.pilotTrait}</span>
                        </p>
                      )}
                      {currentMecha.pilot.backstory && <p><strong>Bio:</strong> <span className="text-muted-foreground italic">{currentMecha.pilot.backstory}</span></p>}
                    </div>
                  </div>
                </div>
              </>
            )}

            {currentMecha.stats && (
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
                        <span className="font-medium text-foreground">{currentMecha.stats?.[statKey.toLowerCase() as keyof Mecha['stats']]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            
            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground">Audio Profile (Mecha)</h4>
              {!currentMecha.voiceLines?.battleCryAudioUrl && (
                <Button onClick={handleGenerateVoiceLines} disabled={isLoadingVoiceLines} className="w-full bg-accent hover:bg-accent/90">
                  {isLoadingVoiceLines ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                  Generate Mecha Voice Audio
                </Button>
              )}
              {currentMecha.voiceLines && (
                <div className="space-y-2 text-sm">
                  {currentMecha.voiceLines.battleCryAudioUrl && (
                    <div className="flex items-center justify-between">
                      <p><strong>Battle Cry</strong></p>
                      <Button variant="outline" size="sm" onClick={() => playAudio(currentMecha.voiceLines?.battleCryAudioUrl)}> <PlayCircle className="mr-2 h-4 w-4"/> Play</Button>
                    </div>
                  )}
                  {currentMecha.voiceLines.voiceLineOnHitAudioUrl && (
                     <div className="flex items-center justify-between">
                        <p><strong>On Hit</strong></p>
                        <Button variant="outline" size="sm" onClick={() => playAudio(currentMecha.voiceLines?.voiceLineOnHitAudioUrl)}><PlayCircle className="mr-2 h-4 w-4"/> Play</Button>
                    </div>
                  )}
                  {currentMecha.voiceLines.voiceLineOnMissAudioUrl && (
                     <div className="flex items-center justify-between">
                        <p><strong>On Miss</strong></p>
                        <Button variant="outline" size="sm" onClick={() => playAudio(currentMecha.voiceLines?.voiceLineOnMissAudioUrl)}><PlayCircle className="mr-2 h-4 w-4"/> Play</Button>
                    </div>
                  )}
                  {currentMecha.voiceLines.voiceLineOnDefendAudioUrl && (
                     <div className="flex items-center justify-between">
                        <p><strong>On Defend</strong></p>
                        <Button variant="outline" size="sm" onClick={() => playAudio(currentMecha.voiceLines?.voiceLineOnDefendAudioUrl)}><PlayCircle className="mr-2 h-4 w-4"/> Play</Button>
                    </div>
                  )}
                  {currentMecha.voiceLines.weaponSoundDescription && (
                    <p><strong>Weapon Sound (Desc):</strong> <span className="text-muted-foreground italic">{currentMecha.voiceLines.weaponSoundDescription}</span></p>
                  )}
                  {currentMecha.voiceLines.battleCryAudioUrl && isLoadingVoiceLines && ( 
                    <div className="flex items-center text-muted-foreground">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Regenerating audio...
                    </div>
                  )}
                  {currentMecha.voiceLines.battleCryAudioUrl && !isLoadingVoiceLines && (
                     <Button variant="ghost" size="sm" onClick={handleGenerateVoiceLines} className="text-accent hover:text-accent/80 mt-1 w-full">
                       <Volume2 className="mr-2 h-4 w-4" /> Re-generate All Audio
                     </Button>
                  )}
                </div>
              )}
            </div>

            <Separator />
            
            <NftMintControls mecha={currentMecha} />

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground">QR Code & Sharing</h4>
              <div className="flex justify-center p-2 bg-white rounded-md w-32 h-32 mx-auto">
                <Image
                  src={currentMecha.qrCodeUrl || "https://placehold.co/128x128.png"}
                  alt={`${currentMecha.name} QR Code`}
                  width={128}
                  height={128}
                  data-ai-hint="qr code"
                />
              </div>
              <div className="mt-4 flex flex-col sm:flex-row gap-2 justify-center">
                <Button variant="outline" onClick={handleShareOnX} className="flex-1">
                  <Twitter className="mr-2 h-4 w-4 text-[#1DA1F2]" />
                  Share on X
                  <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="ml-2 h-4 w-4" data-ai-hint="token currency" />
                </Button>
                <Button variant="outline" onClick={handleCopyLink} className="flex-1">
                  <ClipboardCopy className="mr-2 h-4 w-4" />
                  Copy Link
                  <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="ml-2 h-4 w-4" data-ai-hint="token currency" />
                </Button>
              </div>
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

    