
"use client";

import type { Mecha, BattleRecord, Pilot, P2PTrade } from '@/lib/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import Link from 'next/link';
import { Cpu, Shield, Zap, BarChartBig, Star, QrCode, HelpCircle, CheckCircle, Loader2, AlertTriangle, UserCircle, Sparkles, PlayCircle, FileText, BookOpen, Twitter, ClipboardCopy, History, DollarSign, Fingerprint, UserPlus, Unlink, UserCheck, Hash, FileJson, Network, Video, Trash2, EyeOff, Eye, Handshake } from 'lucide-react';
import { useState, useTransition, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { NftMintControls } from './NftMintControls';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { format, parseISO, formatDistanceToNowStrict } from 'date-fns';
import { ImagePlaceholder } from './ImagePlaceholder';
import { PilotAssignmentModal } from './PilotAssignmentModal';
import { calculateBoostedStats, getStatBoostText } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp, getDoc, collection, query, where, getDocs, writeBatch, arrayUnion, deleteDoc } from 'firebase/firestore';
import type { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { SellMechaModal } from './SellMechaModal';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { scrapMecha } from '@/lib/marketplace-actions';
import { updateMechaVisibility } from '@/app/profile/[userId]/actions';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { P2PTradeOfferModal } from './P2PTradeOfferModal';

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
  "Founder's Legacy": 'bg-gradient-to-br from-yellow-400 via-amber-500 to-yellow-600 text-background border-2 border-yellow-200/50 shadow-lg',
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
    tokenId: mecha.tokenId || null,
    contractAddress: mecha.contractAddress || null,
    transactionHash: mecha.transactionHash || null,
    isListed: mecha.isListed || false,
    isPublic: mecha.isPublic === undefined ? true : mecha.isPublic, // Default to public
    actionVideoUrl: mecha.actionVideoUrl || null,
  };
};


export function MechaDetailsSheet({ mecha: initialMecha, isOpen, onOpenChange }: MechaDetailsSheetProps) {
  const [currentMecha, setCurrentMecha] = useState<Mecha | null>(initialMecha ? ensureMechaDataIntegrityLocal(initialMecha) : null);
  const [isLoadingVideo, startVideoTransition] = useTransition();
  const { toast } = useToast();
  const [isPilotModalOpen, setIsPilotModalOpen] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [isScrapping, setIsScrapping] = useState(false);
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
  
  const handleScrapMecha = async () => {
    if (!currentMecha || !user) return;
    setIsScrapping(true);
    try {
      const result = await scrapMecha(currentMecha.id, user.uid);
      if (result.success) {
        toast({ title: "Mecha Scrapped!", description: `You received ${result.vsdGained} VSD Lite.`});
        onOpenChange(false);
      } else {
        throw new Error(result.error || "An unknown error occurred.");
      }
    } catch (error) {
      toast({ variant: 'destructive', title: "Scrapping Failed", description: (error as Error).message });
    } finally {
      setIsScrapping(false);
    }
  };

  const handleVisibilityChange = async (isPublic: boolean) => {
    if (!currentMecha || !user || currentMecha.userId !== user.uid) return;

    const originalVisibility = currentMecha.isPublic;
    // Optimistically update UI
    setCurrentMecha(prev => prev ? { ...prev, isPublic } : null);

    try {
      const result = await updateMechaVisibility(currentMecha.id, user.uid, isPublic);
      if (!result.success) {
        throw new Error(result.error || 'Failed to update visibility');
      }
      toast({
        title: 'Visibility Updated',
        description: `${currentMecha.name} is now ${isPublic ? 'Public' : 'Private'}.`,
      });
      onOpenChange(isOpen, { ...currentMecha, isPublic });
    } catch (error) {
      // Revert UI on error
      setCurrentMecha(prev => prev ? { ...prev, isPublic: originalVisibility } : null);
      toast({ variant: 'destructive', title: 'Update Failed', description: (error as Error).message });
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

  const shouldUsePlaceholderImage = !currentMecha.imageUrl || currentMecha.imageUrl.includes('placehold.co');
  const pilotShouldUsePlaceholder = !currentMecha.pilot?.avatarUrl || currentMecha.pilot.avatarUrl.includes('placehold.co');

  const effectiveStats = calculateBoostedStats(currentMecha.stats, currentMecha.pilot);
  const hasBoost = currentMecha.pilot && currentMecha.pilot.boostType !== 'None' && (currentMecha.pilot.boostAmount || 0) > 0;
  
  const isOwner = user && user.uid === currentMecha.userId;


  return (
    <TooltipProvider>
    <Sheet open={isOpen} onOpenChange={(openState) => {
      onOpenChange(openState, currentMecha || undefined); // Pass current state on close
    }}>
      <SheetContent className="sm:max-w-lg w-full flex flex-col p-0" side="right">
        <ScrollArea className="flex-grow">
          <SheetHeader className="p-6">
            <div className="relative aspect-[4/5] w-full rounded-lg overflow-hidden border border-border">
              <Link href={`/battle?challengeMechaId=${currentMecha.id}`} title="Click image to challenge this Mecha in Battle Hub">
                {shouldUsePlaceholderImage ? (
                  <ImagePlaceholder iconType="mecha" dataAiHint="mecha portrait" />
                ) : (
                  <Image
                    src={currentMecha.imageUrl!}
                    alt={currentMecha.name}
                    fill
                    style={{ objectFit: "cover" }}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    data-ai-hint="mecha portrait"
                  />
                )}
              </Link>
              <Badge
                className={`absolute top-2 right-2 text-sm font-bold ${rarityColors[currentMecha.rarity] || 'bg-gray-500'}`}
              >
                {currentMecha.rarity}
              </Badge>
            </div>
            
            <SheetTitle className="font-headline text-3xl text-primary mt-4">{currentMecha.name}</SheetTitle>
             <Tooltip>
                <TooltipTrigger asChild>
                    <p className="text-sm font-mono text-red-400/90 flex items-center gap-1 cursor-help">
                      <Fingerprint size={14} />{currentMecha.id}
                    </p>
                </TooltipTrigger>
                <TooltipContent><p>Unique Serial Number</p></TooltipContent>
             </Tooltip>
            <SheetDescription className="text-base text-muted-foreground flex items-center gap-2 pt-1">
              <Cpu size={18} /> {currentMecha.coreClass}
            </SheetDescription>
             <div className="text-sm text-accent font-semibold flex items-center gap-1 pt-1">
                <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="inline-block h-6 w-6 relative -top-px" data-ai-hint="token currency"/> Market Value: {currentMecha.marketValue} VSD Lite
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
                         <Tooltip key={statKey}>
                          <TooltipTrigger asChild><div className="flex justify-between items-center text-sm cursor-help">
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
                            </div></TooltipTrigger>
                          <TooltipContent><p>{statKey === 'SyncRate' ? 'Synchronization Rate with Pilot' : `Base ${statKey} Stat`}</p></TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <Separator />
            
            {isOwner ? (
                 <div>
                    <h4 className="font-semibold text-lg mb-3 text-foreground">Hangar Actions</h4>
                    <div className="p-4 rounded-lg bg-muted/30 border border-border/50 space-y-4">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="visibility-switch" className="flex flex-col space-y-1">
                                <span className="font-medium text-foreground">Public Visibility</span>
                                <span className="text-xs font-normal text-muted-foreground">
                                    Allow this Mecha to be shown on your public profile.
                                </span>
                            </Label>
                            <Switch
                                id="visibility-switch"
                                checked={currentMecha.isPublic}
                                onCheckedChange={handleVisibilityChange}
                                aria-readonly
                            />
                        </div>
                        <Separator />
                        {currentMecha.isListed ? (
                            <Alert variant="default" className="border-yellow-500/30 bg-yellow-500/10 text-yellow-300">
                                <AlertTriangle className="h-5 w-5 text-yellow-400" />
                                <AlertTitle>Mecha is Listed for Sale</AlertTitle>
                                <AlertDescription>
                                    This Mecha is on the marketplace. To modify it, you must first delist it (feature coming soon).
                                </AlertDescription>
                            </Alert>
                        ) : (
                            <div className="space-y-2">
                                <Button onClick={() => setIsSellModalOpen(true)} className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:opacity-90 shadow-lg">
                                    <DollarSign className="mr-2 h-4 w-4" /> Sell on Marketplace
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                    <Button variant="destructive" className="w-full" disabled={isScrapping}>
                                        {isScrapping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                                        Scrap Mecha
                                    </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete your Mecha. You will receive 30% of its market value ({Math.floor(currentMecha.marketValue * 0.3)} VSD Lite) in return.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleScrapMecha} className="bg-destructive hover:bg-destructive/90">
                                                Confirm Scrap
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        )}
                    </div>
                 </div>
            ) : (
                user && !currentMecha.isListed && (
                    <div>
                        <h4 className="font-semibold text-lg mb-3 text-foreground">Trade Actions</h4>
                         <Button onClick={() => setIsTradeModalOpen(true)} className="w-full">
                            <Handshake className="mr-2 h-4 w-4" /> Make an Offer
                        </Button>
                    </div>
                )
            )}


             <div>
              <h4 className="font-semibold text-lg mb-3 text-foreground">Media Profile</h4>
              {currentMecha.actionVideoUrl ? (
                <div className="space-y-2">
                    <video key={currentMecha.actionVideoUrl} src={currentMecha.actionVideoUrl} autoPlay loop muted playsInline className="w-full rounded-md aspect-video bg-muted object-cover" />
                    <p className="text-xs text-muted-foreground text-center">Action video generated.</p>
                </div>
              ) : (
                 <p className="text-xs text-center text-muted-foreground mt-1">No action video available for this Mecha.</p>
              )}
            </div>

            <Separator />
            <NftMintControls mecha={currentMecha} onMintSuccess={handleNftMinted} />
            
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
              <Tooltip>
                  <TooltipTrigger asChild>
                      <div className="flex justify-center p-2 bg-white rounded-md w-32 h-32 mx-auto shadow-md">
                         <Link href={`/battle?challengeMechaId=${currentMecha.id}`} className="cursor-pointer">
                            <div className="w-full h-full relative">
                                <Image
                                    src={currentMecha.qrCodeUrl!}
                                    alt={`${currentMecha.name} QR Code`}
                                    fill
                                    sizes="128px"
                                    style={{objectFit: 'contain'}}
                                    data-ai-hint="qr code"
                                />
                            </div>
                         </Link>
                      </div>
                  </TooltipTrigger>
                  <TooltipContent>
                      <p>Challenge this Mecha in the Battle Hub</p>
                  </TooltipContent>
              </Tooltip>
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
    {currentMecha && user && !isOwner && (
      <P2PTradeOfferModal
        isOpen={isTradeModalOpen}
        onOpenChange={setIsTradeModalOpen}
        mecha={currentMecha}
      />
    )}
    </TooltipProvider>
  );
}
