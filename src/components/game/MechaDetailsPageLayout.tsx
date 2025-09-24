
"use client";

import type { Mecha, BattleRecord, Pilot, P2PTrade } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import Link from 'next/link';
import { PageTitle } from './PageTitle';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, Cpu, Shield, Zap, BarChartBig, Star, QrCode, HelpCircle, CheckCircle, Loader2, AlertTriangle, UserCircle, Sparkles, PlayCircle, FileText, BookOpen, Twitter, ClipboardCopy, History, DollarSign, Fingerprint, UserPlus, Unlink, UserCheck, Hash, FileJson, Network, Video, Trash2, EyeOff, Eye, Handshake } from 'lucide-react';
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
} from "@/components/ui/alert-dialog";
import { P2PTradeOfferModal } from './P2PTradeOfferModal';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';

interface MechaDetailsPageLayoutProps {
  mecha: Mecha;
  onUpdate: (updatedMecha: Mecha) => void;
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

const mechaClassLegend = [
    { name: "Juggernaut", description: "Heavy armor, tank-like, frontline defense." },
    { name: "Scout", description: "Fast, agile, built for reconnaissance." },
    { name: "Aetherblade", description: "Swift close-combat specialist with energy blades." },
    { name: "Sniper", description: "Long-range precision marksman." },
    { name: "Infiltrator", description: "Stealth-based unit for sabotage and espionage." },
    { name: "Artillery", description: "Long-range bombardment with heavy weapons." },
    { name: "Support", description: "Provides repairs, shields, and buffs to allies." },
    { name: "Versatile Frame", description: "A balanced, all-rounder unit." },
    { name: "Royal Vanguard", description: "Founder's Legacy defensive champion." },
    { name: "Celestial Striker", description: "Founder's Legacy aerial superiority fighter." },
    { name: "Apex Juggernaut", description: "Founder's Legacy ultimate siege unit." },
];

const MechaClassTooltip = () => (
    <TooltipContent className="p-4 bg-background border-primary/50 shadow-lg max-w-xs">
        <h4 className="font-headline text-lg text-primary mb-2">Mecha Class Legend</h4>
        <div className="space-y-1.5">
            {mechaClassLegend.map(c => (
                <div key={c.name} className="text-xs">
                    <span className="font-bold text-foreground">{c.name}:</span>
                    <span className="text-muted-foreground ml-1">{c.description}</span>
                </div>
            ))}
        </div>
    </TooltipContent>
);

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

export function MechaDetailsPageLayout({ mecha: initialMecha, onUpdate }: MechaDetailsPageLayoutProps) {
  const [currentMecha, setCurrentMecha] = useState<Mecha>(ensureMechaDataIntegrityLocal(initialMecha));
  const { toast } = useToast();
  const [isPilotModalOpen, setIsPilotModalOpen] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
  const [isScrapping, setIsScrapping] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    setCurrentMecha(ensureMechaDataIntegrityLocal(initialMecha));
  }, [initialMecha]);

  const handleAssignPilot = async (pilotToAssign: Pilot) => {
    if (!db) return;
    const batch = writeBatch(db);
    const assignedPilotRef = doc(db, PILOT_COLLECTION_NAME, pilotToAssign.id);
    batch.update(assignedPilotRef, { assignedMechaId: currentMecha.id, lastPilotedTimestamp: new Date().toISOString(), lastPilotedMechaId: currentMecha.id, updatedAt: serverTimestamp() });
    if (currentMecha.pilotId && currentMecha.pilotId !== pilotToAssign.id) {
      const previousPilotRef = doc(db, PILOT_COLLECTION_NAME, currentMecha.pilotId);
      batch.update(previousPilotRef, { assignedMechaId: null, updatedAt: serverTimestamp() });
    }
    const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, currentMecha.id);
    batch.update(mechaDocRef, { pilotId: pilotToAssign.id, updatedAt: serverTimestamp() });
    try {
      await batch.commit();
      const updatedMechaWithPilot = { ...currentMecha, pilotId: pilotToAssign.id, pilot: ensurePilotDataIntegrityLocal(pilotToAssign) };
      setCurrentMecha(updatedMechaWithPilot);
      onUpdate(updatedMechaWithPilot);
      toast({ title: "Pilot Assigned", description: `${pilotToAssign.name} is now piloting ${currentMecha.name}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Assignment Failed", description: "Could not assign pilot." });
    } finally {
      setIsPilotModalOpen(false);
    }
  };

  const handleDetachPilot = async () => {
    if (!currentMecha.pilotId || !db) return;
    const pilotIdToDetach = currentMecha.pilotId;
    const batch = writeBatch(db);
    const pilotRef = doc(db, PILOT_COLLECTION_NAME, pilotIdToDetach);
    batch.update(pilotRef, { assignedMechaId: null, updatedAt: serverTimestamp() });
    const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, currentMecha.id);
    batch.update(mechaDocRef, { pilotId: null, updatedAt: serverTimestamp() });
    try {
      await batch.commit();
      const updatedMechaNoPilot = { ...currentMecha, pilotId: null, pilot: null };
      setCurrentMecha(updatedMechaNoPilot);
      onUpdate(updatedMechaNoPilot);
      toast({ title: "Pilot Detached", description: `Pilot has been detached from ${currentMecha.name}.` });
    } catch (error) {
      toast({ variant: "destructive", title: "Detach Failed", description: "Could not detach pilot." });
    }
  };
  
  const handleScrapMecha = async () => {
    if (!user) return;
    setIsScrapping(true);
    try {
      const result = await scrapMecha(currentMecha.id, user.uid);
      if (result.success) {
        toast({ title: "Mecha Scrapped!", description: `You received ${result.vsdGained} VSD Lite.` });
        router.push('/my-mechas');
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
    if (!user || currentMecha.userId !== user.uid) return;
    const originalVisibility = currentMecha.isPublic;
    setCurrentMecha(prev => ({ ...prev, isPublic }));
    onUpdate({ ...currentMecha, isPublic });
    try {
      const result = await updateMechaVisibility(currentMecha.id, user.uid, isPublic);
      if (!result.success) throw new Error(result.error || 'Failed to update visibility');
      toast({ title: 'Visibility Updated', description: `${currentMecha.name} is now ${isPublic ? 'Public' : 'Private'}.` });
    } catch (error) {
      setCurrentMecha(prev => ({ ...prev, isPublic: originalVisibility }));
      onUpdate({ ...currentMecha, isPublic: originalVisibility });
      toast({ variant: 'destructive', title: 'Update Failed', description: (error as Error).message });
    }
  };

  const handleNftMinted = (mintedMecha: Mecha) => {
    const updatedMecha = ensureMechaDataIntegrityLocal(mintedMecha);
    setCurrentMecha(updatedMecha);
    onUpdate(updatedMecha);
  };
  
  const onListingUpdate = (isListed: boolean) => {
    const updatedMecha = { ...currentMecha, isListed };
    setCurrentMecha(updatedMecha);
    onUpdate(updatedMecha);
  }

  const sortedBattleHistory = [...(currentMecha.battleHistory || [])].sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());
  const shouldUsePlaceholderImage = !currentMecha.imageUrl || currentMecha.imageUrl.includes('placehold.co');
  const pilotShouldUsePlaceholder = !currentMecha.pilot?.avatarUrl || currentMecha.pilot.avatarUrl.includes('placehold.co');
  const effectiveStats = calculateBoostedStats(currentMecha.stats, currentMecha.pilot);
  const hasBoost = currentMecha.pilot && currentMecha.pilot.boostType !== 'None' && (currentMecha.pilot.boostAmount || 0) > 0;
  const isOwner = user && user.uid === currentMecha.userId;

  return (
    <TooltipProvider>
      <div className="space-y-8">
        <PageTitle
            title={currentMecha.name}
            subtitle={
                <div className="flex items-center gap-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                           <Badge variant="secondary" className="cursor-help text-sm">
                             <Cpu size={14} className="mr-1.5" />
                             {currentMecha.coreClass}
                           </Badge>
                        </TooltipTrigger>
                        <MechaClassTooltip />
                    </Tooltip>
                    <span>class Mecha</span>
                </div>
            }
            icon={<Bot size={36} />}
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Image and Core Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="overflow-hidden">
                <div className="relative aspect-[4/5] w-full">
                    {shouldUsePlaceholderImage ? <ImagePlaceholder iconType="mecha" /> : <Image src={currentMecha.imageUrl!} alt={currentMecha.name} fill style={{ objectFit: "cover" }} sizes="(max-width: 1024px) 100vw, 33vw" data-ai-hint="mecha portrait" />}
                    <Badge className={`absolute top-2 right-2 text-sm font-bold ${rarityColors[currentMecha.rarity]}`}>{currentMecha.rarity}</Badge>
                </div>
            </Card>

             <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><QrCode size={18}/> QR & Sharing</CardTitle></CardHeader>
              <CardContent className="flex flex-col items-center gap-4">
                  <Link href={`/battle?challengeMechaId=${currentMecha.id}`} className="p-2 bg-white rounded-md w-32 h-32 mx-auto shadow-md block"><Image src={currentMecha.qrCodeUrl!} alt={`${currentMecha.name} QR Code`} width={128} height={128} data-ai-hint="qr code" /></Link>
                  <Button variant="outline" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/mechas/${currentMecha.id}`)} className="w-full"><ClipboardCopy className="mr-2 h-4 w-4" /> Copy Profile Link</Button>
              </CardContent>
            </Card>

            {currentMecha.actionVideoUrl && (
                 <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Video size={18}/> Action Video</CardTitle></CardHeader>
                    <CardContent><video key={currentMecha.actionVideoUrl} src={currentMecha.actionVideoUrl} autoPlay loop muted playsInline className="w-full rounded-md aspect-video bg-muted object-cover" /></CardContent>
                </Card>
            )}
          </div>

          {/* Middle Column - Details & History */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Mecha Profile</CardTitle>
                    <Tooltip><TooltipTrigger asChild><p className="text-sm font-mono text-red-400/90 flex items-center gap-1 cursor-help"><Fingerprint size={14} />{currentMecha.id}</p></TooltipTrigger><TooltipContent><p>Unique Serial Number</p></TooltipContent></Tooltip>
                    <p className="text-muted-foreground pt-2">{currentMecha.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                     <Accordion type="single" collapsible className="w-full space-y-1">
                        {currentMecha.backstory && (<AccordionItem value="backstory" className="border-none"><AccordionTrigger className="font-semibold text-sm text-foreground/80 hover:no-underline p-0"><div className="flex items-center gap-2"><BookOpen size={16} /> Backstory</div></AccordionTrigger><AccordionContent className="pt-2 text-xs text-muted-foreground">{currentMecha.backstory}</AccordionContent></AccordionItem>)}
                        {currentMecha.designPhilosophy && (<AccordionItem value="design-philosophy" className="border-none"><AccordionTrigger className="font-semibold text-sm text-foreground/80 hover:no-underline p-0"><div className="flex items-center gap-2"><Sparkles size={16} /> Design Philosophy</div></AccordionTrigger><AccordionContent className="pt-2 text-xs text-muted-foreground italic">{currentMecha.designPhilosophy}</AccordionContent></AccordionItem>)}
                    </Accordion>
                </CardContent>
            </Card>

             <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><History size={18}/> Battle History</CardTitle></CardHeader>
              <CardContent>
                  {sortedBattleHistory.length === 0 ? <p className="text-sm text-muted-foreground">No battle records yet.</p> : (
                    <ScrollArea className="h-48"><div className="space-y-3 pr-4">
                      {sortedBattleHistory.map(record => (
                        <div key={record.id} className="text-xs p-2 rounded-md border bg-card/50"><div className="flex justify-between items-center mb-1"><span className={`font-semibold ${record.result === 'Victory' ? 'text-green-400' : record.result === 'Defeat' ? 'text-red-400' : 'text-yellow-400'}`}>{record.result}</span><span className="text-muted-foreground/80">{format(parseISO(record.date), 'MMM d, yyyy HH:mm')}</span></div><p className="text-muted-foreground">vs <span className="font-medium text-foreground/90">{record.opponentName}</span></p></div>
                      ))}
                    </div></ScrollArea>
                  )}
              </CardContent>
            </Card>

             {isOwner && (
                <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Handshake size={18}/> Hangar Actions</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border"><Label htmlFor="visibility-switch" className="flex flex-col space-y-1"><span className="font-medium">Public Visibility</span><span className="text-xs font-normal text-muted-foreground">Show this Mecha on your public profile.</span></Label><Switch id="visibility-switch" checked={currentMecha.isPublic} onCheckedChange={handleVisibilityChange} /></div>
                        {currentMecha.isListed ? <Alert variant="default" className="border-yellow-500/30 bg-yellow-500/10 text-yellow-300"><AlertTriangle className="h-5 w-5 text-yellow-400" /><AlertTitle>Mecha is Listed for Sale</AlertTitle><AlertDescription>To modify it, you must first delist it.</AlertDescription></Alert> : (
                            <div className="space-y-2 pt-2">
                                <Button onClick={() => setIsSellModalOpen(true)} className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:opacity-90 shadow-lg"><DollarSign className="mr-2 h-4 w-4" /> Sell on Marketplace</Button>
                                <AlertDialog><AlertDialogTrigger asChild><Button variant="destructive" className="w-full" disabled={isScrapping}>{isScrapping ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}Scrap Mecha</Button></AlertDialogTrigger>
                                    <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete your Mecha. You will receive 30% of its market value ({Math.floor(currentMecha.marketValue * 0.3)} VSD Lite).</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={handleScrapMecha} className="bg-destructive hover:bg-destructive/90">Confirm Scrap</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
                                </AlertDialog>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}
            {!isOwner && user && !currentMecha.isListed && (
                 <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Handshake size={18}/> Trade Actions</CardTitle></CardHeader>
                    <CardContent><Button onClick={() => setIsTradeModalOpen(true)} className="w-full"><Handshake className="mr-2 h-4 w-4" /> Make an Offer</Button></CardContent>
                </Card>
            )}
            
          </div>

          {/* Right Column - Stats and Pilot */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><BarChartBig size={18}/> {hasBoost ? "Effective Stats" : "Base Stats"}</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                 {(['Power', 'Armor', 'Speed', 'SyncRate', 'Luck'] as const).map(statKey => {
                    const baseValue = currentMecha.stats[statKey.toLowerCase() as keyof Mecha['stats']];
                    const boostedValue = effectiveStats[statKey.toLowerCase() as keyof Mecha['stats']];
                    const isBoosted = hasBoost && baseValue !== boostedValue;
                    return (
                        <Tooltip key={statKey}>
                        <TooltipTrigger asChild><div className="flex justify-between items-center text-sm cursor-help"><span className="flex items-center text-muted-foreground">{statKey === 'Power' && <Zap size={16} className="mr-2 text-red-400" />}{statKey === 'Armor' && <Shield size={16} className="mr-2 text-blue-400" />}{statKey === 'Speed' && <BarChartBig size={16} className="mr-2 text-green-400" />}{statKey === 'SyncRate' && <HelpCircle size={16} className="mr-2 text-yellow-400" />}{statKey === 'Luck' && <Star size={16} className="mr-2 text-purple-400" />}{statKey}:</span><span className="font-medium">{boostedValue}{isBoosted && <span className="text-xs text-green-400 ml-1">(+{boostedValue - baseValue})</span>}</span></div></TooltipTrigger>
                        <TooltipContent><p>{statKey === 'SyncRate' ? 'Synchronization Rate with Pilot' : `Base ${statKey} Stat`}</p></TooltipContent>
                        </Tooltip>
                    );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><UserCircle size={20} className="text-accent" /> Pilot Assignment</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {currentMecha.pilot ? (
                    <div className="space-y-3">
                        <div className="flex items-start gap-3 p-3 rounded-md bg-muted/30 border"><div className="relative w-16 h-20 rounded-md border overflow-hidden flex-shrink-0">{pilotShouldUsePlaceholder || !currentMecha.pilot.avatarUrl ? <ImagePlaceholder iconType="pilot" className="w-full h-full" aspectRatio="aspect-[4/5]" /> : <Image src={currentMecha.pilot.avatarUrl} alt={currentMecha.pilot.name} fill style={{objectFit:"cover"}} sizes="64px"/>}</div><div className="text-sm"><p className="font-semibold">{currentMecha.pilot.name}</p><p className="text-xs text-muted-foreground">{currentMecha.pilot.species} - {currentMecha.pilot.pilotTrait}</p><p className="text-xs text-accent">{getStatBoostText(currentMecha.pilot)}</p></div></div>
                        {isOwner && <Button onClick={handleDetachPilot} variant="outline" size="sm" className="w-full text-destructive border-destructive/50 hover:bg-destructive/10 hover:text-destructive-foreground"><Unlink className="mr-2 h-4 w-4" /> Detach Pilot</Button>}
                    </div>
                ) : <p className="text-sm text-muted-foreground">No pilot assigned.</p>}
                {isOwner && <Button onClick={() => setIsPilotModalOpen(true)} variant="default" size="sm" className="w-full bg-primary hover:bg-primary/90">{currentMecha.pilot ? <UserCheck className="mr-2 h-4 w-4" /> : <UserPlus className="mr-2 h-4 w-4" />} {currentMecha.pilot ? 'Change Pilot' : 'Assign Pilot'}</Button>}
              </CardContent>
            </Card>
            
             <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Network size={18}/> NFT Status (Simulated)</CardTitle></CardHeader>
                <CardContent><NftMintControls mecha={currentMecha} onMintSuccess={handleNftMinted} /></CardContent>
            </Card>

          </div>
        </div>
      </div>
      {isOwner && (<PilotAssignmentModal isOpen={isPilotModalOpen} onOpenChange={setIsPilotModalOpen} targetMecha={currentMecha} onAssignPilot={handleAssignPilot} />)}
      {isOwner && (<SellMechaModal isOpen={isSellModalOpen} onOpenChange={setIsSellModalOpen} mecha={currentMecha} onListingUpdate={onListingUpdate} />)}
      {!isOwner && user && (<P2PTradeOfferModal isOpen={isTradeModalOpen} onOpenChange={setIsTradeModalOpen} mecha={currentMecha} />)}
    </TooltipProvider>
  );
}
