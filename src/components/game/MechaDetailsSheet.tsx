
"use client";

import type { Mecha, CustomVoiceLinesOutput, BattleRecord, Pilot } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import Link from 'next/link';
import { Cpu, Shield, Zap, BarChartBig, Star, QrCode, Volume2, HelpCircle, CheckCircle, Loader2, AlertTriangle, UserCircle, Sparkles, PlayCircle, FileText, BookOpen, Twitter, ClipboardCopy, History, DollarSign, Fingerprint, UserPlus, Unlink, UserCheck, Hash, FileJson, Network } from 'lucide-react'; // Added Hash, FileJson, Network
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
import { db } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp, getDoc, collection, query, where, getDocs, writeBatch } from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { SellMechaModal } from './SellMechaModal';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots'; // Key to store user's pilots in localStorage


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

const ensurePilotDataIntegrityLocal = (pilot: Pilot): Pilot => ({
  ...pilot,
  boostType: pilot.boostType || 'None',
  boostAmount: pilot.boostAmount || 0,
  assignedMechaId: pilot.assignedMechaId || null,
  lastPilotedTimestamp: pilot.lastPilotedTimestamp || null,
  lastPilotedMechaId: pilot.lastPilotedMechaId || null,
});

const ensureMechaDataIntegrityLocal = (mecha: Mecha): Mecha => {
  return {
    ...mecha,
    stats: mecha.stats || { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 },
    pilot: mecha.pilot ? ensurePilotDataIntegrityLocal(mecha.pilot) : null, 
    pilotId: mecha.pilotId || null,
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    voiceLines: mecha.voiceLines || undefined,
    tokenId: mecha.tokenId || null,
    contractAddress: mecha.contractAddress || null,
    transactionHash: mecha.transactionHash || null,
    isListed: mecha.isListed || false,
  };
};


export function MechaDetailsSheet({ mecha: initialMecha, isOpen, onOpenChange }: MechaDetailsSheetProps) {
  const [currentMecha, setCurrentMecha] = useState<Mecha | null>(initialMecha ? ensureMechaDataIntegrityLocal(initialMecha) : null);
  const [isLoadingVoiceLines, startVoiceLinesTransition] = useTransition();
  const { toast } = useToast();
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);
  const [isPilotModalOpen, setIsPilotModalOpen] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (initialMecha) {
      setCurrentMecha(ensureMechaDataIntegrityLocal(initialMecha));
    } else {
      setCurrentMecha(null);
    }
  }, [initialMecha]);

  // Fetch and cache all user pilots when the sheet for an owned mecha opens
  useEffect(() => {
    const cacheUserPilots = async () => {
      if (isOpen && user && currentMecha?.userId === user.uid && db) {
        try {
          const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", user.uid));
          const querySnapshot = await getDocs(pilotsQuery);
          const pilots = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Pilot));
          localStorage.setItem(ALL_PILOTS_STORAGE_KEY, JSON.stringify(pilots));
        } catch (error) {
          console.error("Failed to cache user pilots:", error);
        }
      }
    };
    cacheUserPilots();
  }, [isOpen, user, currentMecha]);


  useEffect(() => {
    return () => {
      if (audioPlayer) {
        audioPlayer.pause();
        setAudioPlayer(null);
      }
    };
  }, [audioPlayer, isOpen]);

  const handleGenerateVoiceLines = async () => {
    if (!currentMecha || !db) return;
    startVoiceLinesTransition(async () => {
      try {
        const result = await generateVoiceLines({
            mechaDescription: currentMecha.description, 
            mechaName: currentMecha.name,
        });
        const updatedMechaWithVoice = { ...currentMecha, voiceLines: result, updatedAt: serverTimestamp() as Timestamp };
        
        const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, currentMecha.id);
        await updateDoc(mechaDocRef, { voiceLines: result, updatedAt: serverTimestamp() });
        
        setCurrentMecha(updatedMechaWithVoice);
        toast({ title: "Mecha SFX Generated & Saved!", description: `${currentMecha.name}'s weapon sound is ready!` });
        onOpenChange(isOpen, updatedMechaWithVoice); // Notify parent of update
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
    const text = `Check out my MechaSoul Bot: ${currentMecha.name}! Forged in the HyperForge Protocol. Market Value: ${currentMecha.marketValue} VSD. Serial #: ${currentMecha.id}${currentMecha.minted && currentMecha.tokenId ? ` Token ID: ${currentMecha.tokenId}` : ''}`;
    const url = `${window.location.origin}/mechas/${currentMecha.id}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank');
  };

  const handleCopyLink = (textToCopy: string, label: string) => {
    navigator.clipboard.writeText(textToCopy).then(() => {
      toast({ title: `${label} Copied!`, description: `${label} copied to clipboard.` });
    }).catch(err => {
      console.error(`Failed to copy ${label}: `, err);
      toast({ variant: "destructive", title: "Copy Failed", description: `Could not copy ${label} to clipboard.` });
    });
  };

  const handleAssignPilot = async (pilotToAssign: Pilot) => {
    if (!currentMecha || !db) return;

    const batch = writeBatch(db);

    // Update the new pilot's assignment details
    const assignedPilotRef = doc(db, PILOT_COLLECTION_NAME, pilotToAssign.id);
    batch.update(assignedPilotRef, {
      assignedMechaId: currentMecha.id,
      lastPilotedTimestamp: new Date().toISOString(), // Use ISO string for consistency
      lastPilotedMechaId: currentMecha.id,
      updatedAt: serverTimestamp()
    });

    // If there was a previous pilot, detach them
    if (currentMecha.pilotId && currentMecha.pilotId !== pilotToAssign.id) {
      const previousPilotRef = doc(db, PILOT_COLLECTION_NAME, currentMecha.pilotId);
      batch.update(previousPilotRef, {
        assignedMechaId: null, // Detach
        updatedAt: serverTimestamp()
      });
    }
    
    // Update the Mecha with the new pilot's ID
    const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, currentMecha.id);
    batch.update(mechaDocRef, {
      pilotId: pilotToAssign.id,
      updatedAt: serverTimestamp()
    });

    try {
      await batch.commit();
      const updatedMechaWithPilot = { ...currentMecha, pilotId: pilotToAssign.id, pilot: ensurePilotDataIntegrityLocal(pilotToAssign) };
      setCurrentMecha(updatedMechaWithPilot);
      toast({ title: "Pilot Assigned", description: `${pilotToAssign.name} is now piloting ${currentMecha.name}.` });
      onOpenChange(isOpen, updatedMechaWithPilot); // Notify parent of update
    } catch (error) {
      console.error("Error assigning pilot:", error);
      toast({ variant: "destructive", title: "Assignment Failed", description: "Could not assign pilot." });
    } finally {
      setIsPilotModalOpen(false);
    }
  };

  const handleDetachPilot = async () => {
    if (!currentMecha || !currentMecha.pilotId || !db) return;

    const pilotIdToDetach = currentMecha.pilotId;
    const batch = writeBatch(db);

    // Update the pilot being detached
    const pilotRef = doc(db, PILOT_COLLECTION_NAME, pilotIdToDetach);
    batch.update(pilotRef, {
      assignedMechaId: null, // Detach
      updatedAt: serverTimestamp()
    });

    // Update the Mecha to remove pilot association
    const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, currentMecha.id);
    batch.update(mechaDocRef, {
      pilotId: null, // Firestore null
      updatedAt: serverTimestamp()
    });
    
    try {
      await batch.commit();
      const updatedMechaNoPilot = { ...currentMecha, pilotId: null, pilot: null };
      setCurrentMecha(updatedMechaNoPilot);
      toast({ title: "Pilot Detached", description: `Pilot has been detached from ${currentMecha.name}.` });
      onOpenChange(isOpen, updatedMechaNoPilot); // Notify parent of update
    } catch (error) {
      console.error("Error detaching pilot:", error);
      toast({ variant: "destructive", title: "Detach Failed", description: "Could not detach pilot." });
    }
  };


  const handleNftMinted = (mintedMecha: Mecha) => {
    setCurrentMecha(ensureMechaDataIntegrityLocal(mintedMecha));
    onOpenChange(isOpen, ensureMechaDataIntegrityLocal(mintedMecha)); // Pass updated mecha to parent
  };
  
  const onListingUpdate = (isListed: boolean) => {
    setCurrentMecha(prev => prev ? {...prev, isListed} : null);
    onOpenChange(isOpen, currentMecha ? {...currentMecha, isListed} : undefined);
  }


  if (!currentMecha) return null;

  const sortedBattleHistory = currentMecha.battleHistory?.sort((a,b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  const hasAudioData = currentMecha.voiceLines && currentMecha.voiceLines.weaponSoundAudioUrl;

  const shouldUsePlaceholderImage = !currentMecha.imageUrl || currentMecha.imageUrl.includes('placehold.co');
  const shouldUsePlaceholderQR = !currentMecha.qrCodeUrl || currentMecha.qrCodeUrl.includes('placehold.co');
  const pilotShouldUsePlaceholder = !currentMecha.pilot?.avatarUrl || currentMecha.pilot.avatarUrl.includes('placehold.co');

  const effectiveStats = calculateBoostedStats(currentMecha.stats, currentMecha.pilot);
  const hasBoost = currentMecha.pilot && currentMecha.pilot.boostType !== 'None' && (currentMecha.pilot.boostAmount || 0) > 0;
  
  const isOwner = user && user.uid === currentMecha.userId;

  return (
    <>
    <Sheet open={isOpen} onOpenChange={(openState) => {
      onOpenChange(openState, currentMecha || undefined); // Pass current state on close
      if (!openState && audioPlayer) audioPlayer.pause();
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
                        {isOwner && (
                            <Button onClick={handleDetachPilot} variant="outline" size="sm" className="w-full text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive-foreground">
                                <Unlink className="mr-2 h-4 w-4" /> Detach Pilot
                            </Button>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground mb-2">No pilot assigned to this Mecha.</p>
                )}
                {isOwner && (
                    <Button onClick={() => setIsPilotModalOpen(true)} variant="default" size="sm" className="w-full mt-2 bg-primary hover:bg-primary/90">
                       {currentMecha.pilot ? <UserCheck className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />}
                       {currentMecha.pilot ? 'Change Pilot' : 'Assign Pilot'}
                    </Button>
                )}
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
            
            {isOwner && (
                 <div>
                    <h4 className="font-semibold text-lg mb-3 text-foreground">Marketplace Actions</h4>
                    {currentMecha.isListed ? (
                        <Alert variant="default" className="border-yellow-500/30 bg-yellow-500/10 text-yellow-300">
                             <AlertTriangle className="h-5 w-5 text-yellow-400" />
                            <AlertTitle>Mecha is Listed for Sale</AlertTitle>
                            <AlertDescription>
                                This Mecha is currently on the marketplace. To modify it, you must first delist it (feature coming soon).
                            </AlertDescription>
                        </Alert>
                    ) : (
                         <Button onClick={() => setIsSellModalOpen(true)} className="w-full" variant="outline" disabled={!currentMecha.minted}>
                            <DollarSign className="mr-2 h-4 w-4" /> Sell on Marketplace
                         </Button>
                    )}
                    {!currentMecha.minted && <p className="text-xs text-muted-foreground mt-1 text-center">Only minted Mechas can be sold.</p>}
                 </div>
            )}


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
            <NftMintControls mecha={currentMecha} onMintSuccess={handleNftMinted} />
            
            {currentMecha.minted && (currentMecha.contractAddress || currentMecha.tokenId || currentMecha.transactionHash) && (
                <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="onchain-info" className="border-b-0">
                        <AccordionTrigger className="font-semibold text-sm text-muted-foreground hover:no-underline py-2">
                            <div className="flex items-center gap-2"><Network size={16} /> Simulated On-Chain Details</div>
                        </AccordionTrigger>
                        <AccordionContent className="pt-2 space-y-2 text-xs">
                            {currentMecha.contractAddress && (
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Contract:</span>
                                    <div className="flex items-center">
                                        <span className="font-mono text-foreground/80 truncate max-w-[120px] sm:max-w-[150px]" title={currentMecha.contractAddress}>{currentMecha.contractAddress}</span>
                                        <Button variant="ghost" size="icon" className="h-5 w-5 ml-1" onClick={() => handleCopyLink(currentMecha.contractAddress!, 'Contract Address')}>
                                            <ClipboardCopy size={12} />
                                        </Button>
                                    </div>
                                </div>
                            )}
                            {currentMecha.tokenId && (
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Token ID:</span>
                                    <div className="flex items-center">
                                        <span className="font-mono text-foreground/80 truncate max-w-[120px] sm:max-w-[150px]" title={currentMecha.tokenId}>{currentMecha.tokenId}</span>
                                         <Button variant="ghost" size="icon" className="h-5 w-5 ml-1" onClick={() => handleCopyLink(currentMecha.tokenId!, 'Token ID')}>
                                            <ClipboardCopy size={12} />
                                         </Button>
                                    </div>
                                </div>
                            )}
                            {currentMecha.transactionHash && (
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Mint TxHash:</span>
                                    <div className="flex items-center">
                                        <span className="font-mono text-foreground/80 truncate max-w-[120px] sm:max-w-[150px]" title={currentMecha.transactionHash}>{currentMecha.transactionHash}</span>
                                         <Button variant="ghost" size="icon" className="h-5 w-5 ml-1" onClick={() => handleCopyLink(currentMecha.transactionHash!, 'Transaction Hash')}>
                                            <ClipboardCopy size={12} />
                                         </Button>
                                    </div>
                                </div>
                            )}
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            )}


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
                <Button variant="outline" onClick={() => handleCopyLink(`${window.location.origin}/mechas/${currentMecha.id}`, 'Mecha Profile Link')} className="flex-1">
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
      </SheetContent>
    </Sheet>
    
    {currentMecha && (
        <PilotAssignmentModal
            isOpen={isPilotModalOpen}
            onOpenChange={setIsPilotModalOpen}
            targetMecha={currentMecha}
            onAssignPilot={handleAssignPilot}
        />
    )}
    {currentMecha && user && isOwner && (
        <SellMechaModal
            isOpen={isSellModalOpen}
            onOpenChange={setIsSellModalOpen}
            mecha={currentMecha}
            onListingUpdate={onListingUpdate}
        />
    )}
    </>
  );
}

    