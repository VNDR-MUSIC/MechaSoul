
"use client";

import type { Mecha, CustomVoiceLinesOutput, BattleRecord, Pilot } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import Link from 'next/link';
import { Cpu, Shield, Zap, BarChartBig, Star, QrCode, Volume2, HelpCircle, CheckCircle, Loader2, AlertTriangle, UserCircle, Sparkles, PlayCircle, FileText, BookOpen, Twitter, ClipboardCopy, History, DollarSign, Fingerprint, UserPlus, Unlink, UserCheck } from 'lucide-react'; // Replaced LinkBreak with Unlink
import { useState, useTransition, useEffect, useCallback } from 'react';
import { generateVoiceLines } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { NftMintControls } from './NftMintControls';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { format, parseISO, formatDistanceToNowStrict } from 'date-fns';
import { ImagePlaceholder } from './ImagePlaceholder';
import { PilotAssignmentModal } from './PilotAssignmentModal';
import { calculateBoostedStats, getStatBoostText } from '@/lib/utils';
import { useRouter } from 'next/navigation';


const ALL_MECHAS_STORAGE_KEY = 'mechasoul_allMechas';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots';
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha';
const RECENTLY_FORGED_MECHAS_KEY = 'recentlyForgedMechas';

interface MechaDetailsSheetProps {
  mecha: Mecha | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean, updatedMecha?: Mecha) => void;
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

const ensureMechaDataIntegrity = (mecha: Mecha): Mecha => {
  return {
    ...mecha,
    stats: mecha.stats || { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 },
    pilot: mecha.pilot || null, 
    pilotId: mecha.pilotId || null,
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    voiceLines: mecha.voiceLines || undefined,
  };
};

const ensurePilotDataIntegrity = (pilot: Pilot): Pilot => {
  return {
    ...pilot,
    boostType: pilot.boostType || 'None',
    boostAmount: pilot.boostAmount || 0,
    assignedMechaId: pilot.assignedMechaId || null,
    lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
    lastPilotedMechaId: pilot.lastPilotedMechaId || null,
  };
};

const getAllPilotsFromStorage = (): Pilot[] => {
  if (typeof window === 'undefined') return [];
  const storedAllPilotsRaw = localStorage.getItem(ALL_PILOTS_STORAGE_KEY);
  if (storedAllPilotsRaw) {
    try {
      const pilots = JSON.parse(storedAllPilotsRaw) as Pilot[];
      return pilots.map(ensurePilotDataIntegrity);
    } catch (e) { console.error("Error parsing allPilots from localStorage", e); }
  }
  return [];
};


export function MechaDetailsSheet({ mecha: initialMecha, isOpen, onOpenChange }: MechaDetailsSheetProps) {
  const [currentMecha, setCurrentMecha] = useState<Mecha | null>(initialMecha ? ensureMechaDataIntegrity(initialMecha) : null);
  const [isLoadingVoiceLines, startVoiceLinesTransition] = useTransition();
  const { toast } = useToast();
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [isPilotModalOpen, setIsPilotModalOpen] = useState(false);
  const router = useRouter();

  const updateMechaInLocalStorage = useCallback((updatedMecha: Mecha) => {
    if (typeof window === 'undefined') return;

    const updateList = (key: string, item: Mecha) => {
      const rawList = localStorage.getItem(key);
      if (rawList) {
        try {
          let list = JSON.parse(rawList) as Mecha[];
          const index = list.findIndex(m => m.id === item.id);
          if (index !== -1) {
            list[index] = item;
            localStorage.setItem(key, JSON.stringify(list));
          }
        } catch (e) { console.error(`Error updating ${key}`, e); }
      }
    };
    
    updateList(ALL_MECHAS_STORAGE_KEY, updatedMecha);
    updateList(RECENTLY_FORGED_MECHAS_KEY, updatedMecha);

    const lastForgedRaw = localStorage.getItem(LAST_FORGED_MECHA_KEY);
    if (lastForgedRaw) {
        try {
            const lastForged = JSON.parse(lastForgedRaw) as Mecha;
            if (lastForged.id === updatedMecha.id) {
                localStorage.setItem(LAST_FORGED_MECHA_KEY, JSON.stringify(updatedMecha));
            }
        } catch (e) { console.error("Error updating lastForgedMecha", e); }
    }
  }, []);

  useEffect(() => {
    if (initialMecha) {
      let resolvedMecha = ensureMechaDataIntegrity(initialMecha);
      if (resolvedMecha.pilotId && !resolvedMecha.pilot) {
        const allPilots = getAllPilotsFromStorage();
        const assignedPilot = allPilots.find(p => p.id === resolvedMecha.pilotId);
        if (assignedPilot) {
          resolvedMecha.pilot = ensurePilotDataIntegrity(assignedPilot);
        }
      } else if (resolvedMecha.pilot) {
         resolvedMecha.pilot = ensurePilotDataIntegrity(resolvedMecha.pilot);
      }
      setCurrentMecha(resolvedMecha);
    } else {
      setCurrentMecha(null);
    }
  }, [initialMecha]);

  useEffect(() => {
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
        const result = await generateVoiceLines({
            mechaDescription: currentMecha.description, // For context
            mechaName: currentMecha.name,
        });
        const updatedMecha = { ...currentMecha, voiceLines: result };
        setCurrentMecha(updatedMecha);
        updateMechaInLocalStorage(updatedMecha); 
        toast({ title: "Mecha SFX Generated!", description: `${currentMecha.name}'s weapon sound is ready!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating SFX", description: (error as Error).message });
      }
    });
  };

  const playAudio = (audioUrl?: string) => {
    if (audioPlayer) audioPlayer.pause();
    if (audioUrl && audioUrl !== '') {
      const newAudio = new Audio(audioUrl);
      setAudioPlayer(newAudio);
      newAudio.play().catch(e => {
        console.error("Error playing audio:", e);
        toast({ variant: "destructive", title: "Playback Error", description: "Could not play audio."});
      });
    } else {
      toast({ variant: "default", title: "No Audio Available", description: "Audio for this SFX is not available."});
    }
  };

  const handleShareOnX = () => {
    if (!currentMecha) return;
    const text = `Check out my MechaSoul Bot: ${currentMecha.name}! Forged in the HyperForge Protocol. Market Value: ${currentMecha.marketValue} VSD. Serial #: ${currentMecha.id}`;
    const url = `${window.location.origin}/mechas/${currentMecha.id}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank');
  };

  const handleCopyLink = () => {
    if (!currentMecha) return;
    const url = `${window.location.origin}/mechas/${currentMecha.id}`;
    navigator.clipboard.writeText(url).then(() => {
      toast({ title: "Link Copied!", description: "Mecha profile link copied to clipboard." });
    }).catch(err => {
      console.error('Failed to copy: ', err);
      toast({ variant: "destructive", title: "Copy Failed", description: "Could not copy link to clipboard." });
    });
  };

  const handleAssignPilot = (pilotToAssign: Pilot) => {
    if (!currentMecha) return;

    const allPilots = getAllPilotsFromStorage();
    const updatedPilots = allPilots.map(p => {
      if (p.id === pilotToAssign.id) { 
        return {
          ...p,
          assignedMechaId: currentMecha.id,
          lastPilotedTimestamp: new Date().toISOString(),
          lastPilotedMechaId: currentMecha.id, 
        };
      }
      if (p.assignedMechaId === currentMecha.id && p.id !== pilotToAssign.id) { 
        return { ...p, assignedMechaId: null };
      }
      return p;
    });
    localStorage.setItem(ALL_PILOTS_STORAGE_KEY, JSON.stringify(updatedPilots));
    
    const assignedPilotFull = updatedPilots.find(p => p.id === pilotToAssign.id);

    const updatedMecha: Mecha = {
      ...currentMecha,
      pilotId: pilotToAssign.id,
      pilot: assignedPilotFull ? ensurePilotDataIntegrity(assignedPilotFull) : null,
    };
    setCurrentMecha(updatedMecha);
    updateMechaInLocalStorage(updatedMecha);
    toast({ title: "Pilot Assigned", description: `${pilotToAssign.name} is now piloting ${currentMecha.name}.` });
    setIsPilotModalOpen(false);
  };

  const handleDetachPilot = () => {
    if (!currentMecha || !currentMecha.pilotId) return;

    const pilotIdToDetach = currentMecha.pilotId;
    const allPilots = getAllPilotsFromStorage();
    const updatedPilots = allPilots.map(p => {
      if (p.id === pilotIdToDetach) {
        return {
          ...p,
          assignedMechaId: null,
        };
      }
      return p;
    });
    localStorage.setItem(ALL_PILOTS_STORAGE_KEY, JSON.stringify(updatedPilots));

    const updatedMecha: Mecha = {
      ...currentMecha,
      pilotId: null,
      pilot: null,
    };
    setCurrentMecha(updatedMecha);
    updateMechaInLocalStorage(updatedMecha);
    toast({ title: "Pilot Detached", description: `Pilot has been detached from ${currentMecha.name}.` });
  };


  if (!currentMecha) return null;

  const sortedBattleHistory = currentMecha.battleHistory?.sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  const hasAudioData = currentMecha.voiceLines && currentMecha.voiceLines.weaponSoundAudioUrl;

  const shouldUsePlaceholderImage = !currentMecha.imageUrl || currentMecha.imageUrl.includes('placehold.co');
  const shouldUsePlaceholderQR = !currentMecha.qrCodeUrl || currentMecha.qrCodeUrl.includes('placehold.co');
  const pilotShouldUsePlaceholder = !currentMecha.pilot?.avatarUrl || currentMecha.pilot.avatarUrl.includes('placehold.co');

  const effectiveStats = calculateBoostedStats(currentMecha.stats, currentMecha.pilot);
  const hasBoost = currentMecha.pilot && currentMecha.pilot.boostType !== 'None' && (currentMecha.pilot.boostAmount || 0) > 0;


  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
      onOpenChange(open, currentMecha || undefined);
      if (!open && audioPlayer) audioPlayer.pause();
    }}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden mb-4 border border-border">
               <Link href={`/battle?challengeMechaId=${currentMecha.id}`} title="Click image to challenge this Mecha in Battle Hub">
                {shouldUsePlaceholderImage ? (
                  <ImagePlaceholder iconType="mecha" dataAiHint="mecha portrait" />
                ) : (
                  <Image
                    src={currentMecha.imageUrl!}
                    alt={currentMecha.name}
                    fill
                    style={{objectFit:"cover"}}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    data-ai-hint="mecha portrait"
                  />
                )}
              </Link>
              <Badge
                className={`absolute top-2 right-2 text-sm font-bold ${rarityColors[currentMecha.rarity] || 'bg-gray-500'} ${currentMecha.rarity !== "Founder's Legacy" ? "text-white" : ""}`}
              >
                {currentMecha.rarity}
              </Badge>
            </div>
            <SheetTitle className="font-headline text-3xl text-primary">{currentMecha.name}</SheetTitle>
             <p className="text-sm font-mono text-red-400/90 flex items-center gap-1" title="Serial Number">
               <Fingerprint size={14} />{currentMecha.id}
            </p>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2 pt-1">
              <Cpu size={18} /> {currentMecha.coreClass}
            </SheetDescription>
             <div className="text-sm text-accent font-semibold flex items-center gap-1 pt-1">
                <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px" data-ai-hint="token currency"/> Market Value: {currentMecha.marketValue} VSD
            </div>
          </SheetHeader>

          <div className="px-6 pb-6 space-y-6">
            <Accordion type="single" collapsible className="w-full space-y-3" defaultValue="description">
              <AccordionItem value="description" className="border-none">
                <AccordionTrigger className="font-semibold text-lg text-foreground hover:no-underline p-0">
                  <div className="flex items-center gap-2"><FileText size={18} /> Description</div>
                </AccordionTrigger>
                <AccordionContent className="pt-2">
                  <p className="text-sm text-muted-foreground">{currentMecha.description}</p>
                </AccordionContent>
              </AccordionItem>

              {currentMecha.backstory && (
                <AccordionItem value="backstory" className="border-none">
                  <AccordionTrigger className="font-semibold text-lg text-foreground hover:no-underline p-0">
                     <div className="flex items-center gap-2"><BookOpen size={18} /> Backstory</div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2">
                    <p className="text-sm text-muted-foreground">{currentMecha.backstory}</p>
                  </AccordionContent>
                </AccordionItem>
              )}

              {currentMecha.designPhilosophy && (
                 <AccordionItem value="design-philosophy" className="border-none">
                  <AccordionTrigger className="font-semibold text-lg text-foreground hover:no-underline p-0">
                     <div className="flex items-center gap-2"><Sparkles size={18} /> Design Philosophy</div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2">
                    <p className="text-sm text-muted-foreground italic">{currentMecha.designPhilosophy}</p>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>

            <Separator />
             <div>
                <h4 className="font-semibold text-lg mb-3 text-foreground flex items-center gap-2">
                    <UserCircle size={20} className="text-accent" /> Pilot Assignment
                </h4>
                {currentMecha.pilot ? (
                    <div className="p-3 rounded-md bg-muted/50 border border-border space-y-3">
                        <div className="flex items-start gap-3">
                            <div className="relative w-16 h-20 rounded-md border overflow-hidden flex-shrink-0">
                                {pilotShouldUsePlaceholder || !currentMecha.pilot.avatarUrl ? (
                                    <ImagePlaceholder iconType="pilot" dataAiHint={`${currentMecha.pilot.species.toLowerCase().split(' ')[0]} pilot`} className="w-full h-full" aspectRatio="aspect-[4/5]" />
                                ) : (
                                    <Image src={currentMecha.pilot.avatarUrl} alt={currentMecha.pilot.name} fill style={{objectFit:"cover"}} sizes="64px" data-ai-hint={`${currentMecha.pilot.species.toLowerCase().split(' ')[0]} pilot`} />
                                )}
                            </div>
                            <div className="text-sm">
                                <p className="font-semibold text-foreground">{currentMecha.pilot.name}</p>
                                <p className="text-xs text-muted-foreground">{currentMecha.pilot.species} - {currentMecha.pilot.pilotTrait}</p>
                                <p className="text-xs text-accent">{getStatBoostText(currentMecha.pilot)}</p>
                            </div>
                        </div>
                        <Button onClick={handleDetachPilot} variant="outline" size="sm" className="w-full text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive-foreground">
                            <Unlink className="mr-2 h-4 w-4" /> Detach Pilot
                        </Button>
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground mb-2">No pilot assigned to this Mecha.</p>
                )}
                <Button onClick={() => setIsPilotModalOpen(true)} variant="default" size="sm" className="w-full mt-2 bg-primary hover:bg-primary/90">
                   {currentMecha.pilot ? <UserCheck className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                   {currentMecha.pilot ? 'Change Pilot' : 'Assign Pilot'}
                </Button>
            </div>


            {currentMecha.stats && (
              <>
                <Separator />
                <div>
                  <h4 className="font-semibold text-lg mb-3 text-foreground">
                    {hasBoost ? "Effective Stats (with Pilot Boost)" : "Base Stats"}
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck'] as const).map(statKey => {
                      const baseValue = currentMecha.stats[statKey.toLowerCase() as keyof Mecha['stats']];
                      const boostedValue = effectiveStats[statKey.toLowerCase() as keyof Mecha['stats']];
                      const isBoosted = hasBoost && baseValue !== boostedValue;
                      return (
                        <div key={statKey} className="flex justify-between items-center text-sm">
                          <span className="flex items-center text-muted-foreground">
                            {statKey === 'Power' && <Zap size={16} className="mr-2 text-red-400" />}
                            {statKey === 'Armor' && <Shield size={16} className="mr-2 text-blue-400" />}
                            {statKey === 'Speed' && <BarChartBig size={16} className="mr-2 text-green-400" />}
                            {statKey === 'SyncRate' && <HelpCircle size={16} className="mr-2 text-yellow-400" />}
                            {statKey === 'Luck' && <Star size={16} className="mr-2 text-purple-400" />}
                            {statKey}:
                          </span>
                          <span className="font-medium text-foreground">
                            {boostedValue}
                            {isBoosted && <span className="text-xs text-green-400 ml-1">(+{boostedValue - baseValue})</span>}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <Separator />

             <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground">Audio Profile (Mecha SFX)</h4>
              <Button onClick={handleGenerateVoiceLines} className="w-full bg-accent hover:bg-accent/90" disabled={isLoadingVoiceLines}>
                {isLoadingVoiceLines ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Volume2 className="mr-2 h-4 w-4" />}
                Generate Weapon SFX
              </Button>

              {currentMecha.voiceLines && hasAudioData && (
                <div className="space-y-2 text-sm mt-3">
                  {currentMecha.voiceLines.weaponSoundAudioUrl && (
                    <div className="flex items-center justify-between">
                      <p><strong>Weapon SFX</strong> (<span className="italic text-muted-foreground text-xs">{currentMecha.voiceLines.weaponSoundVocalizationText}</span>)</p>
                      <Button variant="outline" size="sm" onClick={() => playAudio(currentMecha.voiceLines?.weaponSoundAudioUrl)}><PlayCircle className="mr-2 h-4 w-4"/> Play</Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <Separator />
            <NftMintControls mecha={currentMecha} />
            <Separator />

            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="battle-history" className="border-b-0">
                <AccordionTrigger className="font-semibold text-lg text-foreground hover:no-underline py-2">
                    <div className="flex items-center gap-2"><History size={18} /> Battle Activity Ledger</div>
                </AccordionTrigger>
                <AccordionContent className="pt-2">
                  {(!sortedBattleHistory || sortedBattleHistory.length === 0) ? (
                    <p className="text-sm text-muted-foreground">No battle records yet for {currentMecha.name}.</p>
                  ) : (
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                      {sortedBattleHistory.map(record => (
                        <div key={record.id} className="text-xs p-2 rounded-md border bg-card/50">
                          <div className="flex justify-between items-center mb-1">
                            <span className={`font-semibold ${record.result === 'Victory' ? 'text-green-400' : record.result === 'Defeat' ? 'text-red-400' : 'text-yellow-400'}`}>
                              {record.result}
                            </span>
                            <span className="text-muted-foreground/80">{format(parseISO(record.date), 'MMM d, yyyy HH:mm')}</span>
                          </div>
                          <p className="text-muted-foreground">
                            vs <span className="font-medium text-foreground/90">{record.opponentName}</span>
                            {record.opponentMechaClass && ` (${record.opponentMechaClass})`}
                          </p>
                          {record.details && <p className="text-muted-foreground/70 italic text-[0.7rem] mt-0.5">{record.details}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            <Separator />

            <div>
              <h4 className="font-semibold text-lg mb-2 text-foreground">QR Code & Sharing</h4>
              <div className="flex justify-center p-2 bg-white rounded-md w-32 h-32 mx-auto shadow-md">
                 <Link href={`/battle?challengeMechaId=${currentMecha.id}`} title="Click QR to challenge this Mecha in Battle Hub" className="cursor-pointer">
                    {shouldUsePlaceholderQR ? (
                    <ImagePlaceholder iconType="qr-code" dataAiHint="qr code" aspectRatio="aspect-square" className="w-full h-full" />
                    ) : (
                    <Image
                        src={currentMecha.qrCodeUrl!}
                        alt={`${currentMecha.name} QR Code`}
                        width={128}
                        height={128}
                        data-ai-hint="qr code"
                    />
                    )}
                 </Link>
              </div>
              <div className="mt-4 flex flex-col sm:flex-row gap-2 justify-center">
                <Button variant="outline" onClick={handleShareOnX} className="flex-1">
                  <Twitter className="mr-2 h-4 w-4 text-[#1DA1F2]" />
                   Share on X
                </Button>
                <Button variant="outline" onClick={handleCopyLink} className="flex-1">
                  <ClipboardCopy className="mr-2 h-4 w-4" />
                  Copy Link
                </Button>
              </div>
            </div>
          </div>
        </ScrollArea>
        <SheetFooter className="p-6 border-t bg-background">
          <Button variant="outline" onClick={() => {
            onOpenChange(false, currentMecha || undefined);
            if (audioPlayer) audioPlayer.pause();
          }} className="w-full">Close</Button>
        </SheetFooter>

        {currentMecha && (
            <PilotAssignmentModal
                isOpen={isPilotModalOpen}
                onOpenChange={setIsPilotModalOpen}
                targetMecha={currentMecha}
                onAssignPilot={handleAssignPilot}
            />
        )}
      </SheetContent>
    </Sheet>
  );
}

