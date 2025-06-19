
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { QrCode, Swords, ShieldAlert, Info, Bot, ShieldCheck, Fingerprint, UserCheck, LogIn, Send, Coins, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { QRScannerModal } from '@/components/game/QRScannerModal';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import type { Mecha, BattleRecord } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { mockSentinels as defaultSentinels } from '@/lib/mockData';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';

interface OpponentInfo {
  name: string;
  type: 'qr' | 'sentinel' | 'qr_mecha';
  id?: string;
  mechaClass?: string;
  imageUrl?: string | null;
  serialNumber?: string; // Added for display
}

const PICK_A_FIGHT_COST = 5; // VSD
const ALL_MECHAS_STORAGE_KEY = 'mechasoul_allMechas';
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha'; 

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

const processLoadedMecha = (mecha: Mecha): Mecha => {
  return {
    ...mecha,
    imageUrl: mecha.imageUrl || null,
    marketValue: typeof mecha.marketValue === 'number' ? mecha.marketValue : getInitialMarketValueByRarity(mecha.rarity),
    battleHistory: Array.isArray(mecha.battleHistory) ? mecha.battleHistory : [],
    qrCodeUrl: mecha.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mecha.id}`,
    description: mecha.description || "No description available.",
    stats: mecha.stats || { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 },
    backstory: mecha.backstory || "No detailed backstory available.",
    designPhilosophy: mecha.designPhilosophy || "Standard HyperForge construction.",
    pilot: mecha.pilot || undefined,
  };
};

const getAllUserMechasFromStorage = (): Mecha[] => {
  if (typeof window === 'undefined') return [];
  const storedAllMechasRaw = localStorage.getItem(ALL_MECHAS_STORAGE_KEY);
  if (storedAllMechasRaw) {
    try {
      const mechas = JSON.parse(storedAllMechasRaw) as Mecha[];
      return mechas.map(processLoadedMecha);
    } catch (e) {
      console.error("Error parsing allMechas from localStorage", e);
    }
  }
  // Fallback to old keys if new one is empty, for migration
  const allUserMechasMap = new Map<string, Mecha>();
  const storedLastForgedMechaRaw = localStorage.getItem(LAST_FORGED_MECHA_KEY);
  if (storedLastForgedMechaRaw) {
    try {
      const forged = JSON.parse(storedLastForgedMechaRaw) as Mecha;
      allUserMechasMap.set(forged.id, processLoadedMecha(forged));
    } catch (e) { console.error("Error parsing lastForgedMecha (fallback)", e); }
  }
  const recentlyForgedRaw = localStorage.getItem('recentlyForgedMechas');
  if (recentlyForgedRaw) {
    try {
      const recentlyForgedList = JSON.parse(recentlyForgedRaw) as Mecha[];
      recentlyForgedList.forEach(mecha => {
        allUserMechasMap.set(mecha.id, processLoadedMecha(mecha));
      });
    } catch (e) { console.error("Error parsing recently forged mechas (fallback)", e); }
  }
  return Array.from(allUserMechasMap.values());
};

export default function BattlePage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [opponentInfo, setOpponentInfo] = useState<OpponentInfo | null>(null);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const router = useRouter();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  const [playerMecha, setPlayerMecha] = useState<Mecha | null>(null);
  const [playerMechaIdentified, setPlayerMechaIdentified] = useState(false);
  const [mechaIdCode, setMechaIdCode] = useState('');

  const [availableSentinels, setAvailableSentinels] = useState<Mecha[]>([]);
  const [canStartBattle, setCanStartBattle] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      setAvailableSentinels(defaultSentinels.map(processLoadedMecha));
    }
  }, []);

  const handleLoadPlayerMecha = () => {
    if (typeof window !== 'undefined') {
      if (!mechaIdCode.trim()) {
        toast({ variant: "destructive", title: "Input Required", description: "Please enter your Mecha Serial # (ID Code)." });
        setBattleLog(prev => [...prev, "Error: Mecha Serial # (ID Code) cannot be empty."]);
        setPlayerMechaIdentified(false);
        setPlayerMecha(null);
        setCanStartBattle(false);
        return;
      }

      const allUserMechas = getAllUserMechasFromStorage();
      const targetId = mechaIdCode.trim();
      const foundMecha = allUserMechas.find(m => m.id === targetId) || null;

      if (foundMecha) {
        setPlayerMecha(foundMecha);
        setPlayerMechaIdentified(true);
        setBattleLog(prev => [...prev, `Player Mecha '${foundMecha!.name}' (Serial #: ${targetId}) identified. Market Value: ${foundMecha!.marketValue} VSD.`]);
        toast({ title: "Mecha Loaded", description: `${foundMecha!.name} is ready for deployment.` });
        if (opponentInfo && (opponentInfo.type === 'sentinel' || opponentInfo.type === 'qr_mecha')) {
          setCanStartBattle(true);
        }
      } else {
        setPlayerMecha(null);
        setPlayerMechaIdentified(false);
        setBattleLog(prev => [...prev, `Error: Mecha with Serial # '${targetId}' not found in your records.`]);
        toast({ variant: "destructive", title: "Load Failed", description: `Mecha with Serial # "${targetId}" not found.` });
        setCanStartBattle(false);
      }
    }
  };

  const handleChangeMecha = () => {
    setPlayerMecha(null);
    setPlayerMechaIdentified(false);
    setMechaIdCode('');
    setCanStartBattle(false);
    setBattleLog(prev => [...prev, "Player Mecha changed. Please identify your new Mecha."]);
  };

  const resetOpponentState = () => {
    setOpponentInfo(null);
    setCanStartBattle(false);
  };

  const handleScanSuccess = (data: string) => {
    resetOpponentState();
    setIsScannerOpen(false);

    if (data.startsWith("MechaProfile::")) {
      const mechaId = data.split("::")[1];
      setBattleLog(prev => [...prev, `Scanned Mecha Profile Serial #: ${mechaId}. Attempting to load as opponent...`]);

      if (typeof window !== 'undefined') {
        const allKnownMechas = [...getAllUserMechasFromStorage(), ...availableSentinels]; 
        const foundOpponentMecha = allKnownMechas.find(m => m.id === mechaId) || null;

        if (foundOpponentMecha) {
          setOpponentInfo({
            name: foundOpponentMecha.name,
            type: 'qr_mecha',
            id: foundOpponentMecha.id,
            mechaClass: foundOpponentMecha.coreClass,
            imageUrl: foundOpponentMecha.imageUrl,
            serialNumber: foundOpponentMecha.id,
          });
          setBattleLog(prev => [...prev, `Opponent Mecha '${foundOpponentMecha.name}' (Serial #: ${foundOpponentMecha.id}) loaded. Identify your Mecha to battle.`]);
          toast({ title: "Opponent Loaded", description: `${foundOpponentMecha.name} is ready to face you.` });
          if (playerMechaIdentified) {
            setCanStartBattle(true);
          }
        } else {
          setBattleLog(prev => [...prev, `Error: Scanned Mecha with Serial # '${mechaId}' not found in known records.`]);
          toast({ variant: "destructive", title: "Opponent Not Found", description: `Mecha with Serial # "${mechaId}" not found.` });
        }
      }
    } else {
      setOpponentInfo({ name: data, type: 'qr', id: data, imageUrl: null, serialNumber: 'N/A' });
      setBattleLog(prev => [...prev, `Scanned generic QR: ${data}. You may need to "Pick a Fight" to engage if player mecha is identified.`]);
      if (playerMechaIdentified) {
         setCanStartBattle(false); // Can't battle generic QR directly
      }
    }
  };

  const handleChallengeSentinel = (sentinel: Mecha) => {
    resetOpponentState();
    setOpponentInfo({
      name: sentinel.name,
      type: 'sentinel',
      id: sentinel.id,
      mechaClass: sentinel.coreClass,
      imageUrl: sentinel.imageUrl,
      serialNumber: sentinel.id,
    });
    setBattleLog(prev => [...prev, `Challenging HyperForge Sentinel: ${sentinel.name} (Serial #: ${sentinel.id})`]);
    if (playerMechaIdentified) {
      setCanStartBattle(true);
    }
  };

  const handlePickAFight = () => {
    if (!opponentInfo || opponentInfo.type !== 'qr') {
        toast({ variant: "destructive", title: "Invalid Action", description: "Pick a Fight is for generic QR scanned opponents."});
        return;
    }
    if (!playerMechaIdentified) {
        toast({ variant: "destructive", title: "Identify Mecha", description: "Please load your Mecha first."});
        return;
    }
    setCanStartBattle(true);
    setBattleLog(prev => [...prev, `You chose to pick a fight with ${opponentInfo.name} for ${PICK_A_FIGHT_COST} VSD (simulated).`]);
    toast({ title: "Fight Initiated!", description: `You are forcing a battle with ${opponentInfo.name}. Cost: ${PICK_A_FIGHT_COST} VSD (Simulated).` });
  };

  const saveBattleRecord = (record: BattleRecord) => {
    if (!playerMecha) return;

    let mechaToUpdate = { ...playerMecha };
    if (!mechaToUpdate.battleHistory) {
      mechaToUpdate.battleHistory = [];
    }
    mechaToUpdate.battleHistory.unshift(record); // Add to the beginning for recent first

    if (typeof mechaToUpdate.marketValue !== 'number') {
      mechaToUpdate.marketValue = getInitialMarketValueByRarity(mechaToUpdate.rarity);
    }
    switch (record.result) {
      case 'Victory':
        mechaToUpdate.marketValue += 10;
        break;
      case 'Draw':
        mechaToUpdate.marketValue += 5;
        break;
      case 'Defeat':
        mechaToUpdate.marketValue += 2; // Still get a small increase for participation
        break;
    }

    setPlayerMecha(mechaToUpdate); 

    if (typeof window !== 'undefined') {
      const allMechas = getAllUserMechasFromStorage();
      const index = allMechas.findIndex(m => m.id === mechaToUpdate.id);
      if (index !== -1) {
        allMechas[index] = mechaToUpdate;
        localStorage.setItem(ALL_MECHAS_STORAGE_KEY, JSON.stringify(allMechas));
      } else {
        localStorage.setItem(ALL_MECHAS_STORAGE_KEY, JSON.stringify([...allMechas, mechaToUpdate]));
      }

      const lastForgedRaw = localStorage.getItem(LAST_FORGED_MECHA_KEY);
      if (lastForgedRaw) {
          try {
              const lastForged = JSON.parse(lastForgedRaw) as Mecha;
              if (lastForged.id === mechaToUpdate.id) {
                  localStorage.setItem(LAST_FORGED_MECHA_KEY, JSON.stringify(mechaToUpdate));
              }
          } catch (e) { console.error("Error updating lastForgedMecha", e); }
      }

      const recentlyForgedRaw = localStorage.getItem('recentlyForgedMechas');
      if (recentlyForgedRaw) {
          try {
              let recentlyForged: Mecha[] = JSON.parse(recentlyForgedRaw);
              const recentIndex = recentlyForged.findIndex(m => m.id === mechaToUpdate.id);
              if (recentIndex !== -1) {
                  recentlyForged[recentIndex] = mechaToUpdate;
                  localStorage.setItem('recentlyForgedMechas', JSON.stringify(recentlyForged));
              }
          } catch (e) {
              console.error("Error updating battle record in recentlyForgedMechas", e);
          }
      }
    }
    toast({ title: "Battle Record Saved", description: `History & Market Value updated for ${mechaToUpdate.name}. New Value: ${mechaToUpdate.marketValue} VSD.` });
  };

  const simulateBattle = () => {
    if (!playerMechaIdentified || !playerMecha) {
      setBattleLog(prev => [...prev, "Error: Player Mecha not identified."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Please load your Mecha first." });
      return;
    }
    if (!opponentInfo) {
      setBattleLog(prev => [...prev, "Error: No opponent selected for battle."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Please select an opponent." });
      return;
    }
    if (!canStartBattle) {
      setBattleLog(prev => [...prev, "Error: Battle not authorized. Challenge a Sentinel, scan a Mecha, or Pick a Fight."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Battle conditions not met." });
      return;
    }

    setBattleLog(prev => [...prev, `--- Battle Start: ${playerMecha.name} (Serial #: ${playerMecha.id}) vs ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber || 'N/A'}) ---`]);

    const results: BattleRecord['result'][] = ['Victory', 'Defeat', 'Draw'];
    const battleResult = results[Math.floor(Math.random() * results.length)];

    let currentLog: string[] = [];
    currentLog.push(`${playerMecha.name} engages ${opponentInfo.name}!`);
    currentLog.push(`${playerMecha.name} attacks! Deals ${Math.floor(Math.random() * 50) + 10} damage.`);
    currentLog.push(`${opponentInfo.name} retaliates! Deals ${Math.floor(Math.random() * 50) + 10} damage.`);

    if (battleResult === 'Victory') {
      currentLog.push(`${playerMecha.name} emerges VICTORIOUS! Market Value Increased.`);
    } else if (battleResult === 'Defeat') {
      currentLog.push(`${opponentInfo.name} has DEFEATED ${playerMecha.name}! Market Value slightly increased.`);
    } else {
      currentLog.push(`The battle ends in a DRAW! Market Value increased.`);
    }
    currentLog.push(`--- Battle End ---`);

    setBattleLog(prev => [...prev, ...currentLog]);

    const battleDetails = opponentInfo.type === 'sentinel' ? `Challenged HyperForge Sentinel: ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber})` :
                          opponentInfo.type === 'qr_mecha' ? `Battled scanned Mecha: ${opponentInfo.name} (Serial #: ${opponentInfo.serialNumber})` :
                          `Picked fight with generic QR target: ${opponentInfo.name}`;

    const record: BattleRecord = {
      id: crypto.randomUUID(),
      opponentName: opponentInfo.name,
      opponentImageUrl: (opponentInfo.type === 'sentinel' || opponentInfo.type === 'qr_mecha') ? opponentInfo.imageUrl || undefined : undefined,
      opponentMechaClass: (opponentInfo.type === 'sentinel' || opponentInfo.type === 'qr_mecha') ? opponentInfo.mechaClass : 'Unknown Class',
      result: battleResult,
      date: new Date().toISOString(),
      mechaId: playerMecha.id,
      mechaName: playerMecha.name,
      details: battleDetails
    };
    saveBattleRecord(record);
    setCanStartBattle(false); // Reset battle state after simulation
  };

  const playerDisplayMecha = playerMecha || { name: "Identify Your Mecha", imageUrl: null, coreClass: "Unknown", marketValue: 0, id: '', rarity: 'Common', description: '' };
  const playerShouldUsePlaceholder = !playerDisplayMecha.imageUrl || playerDisplayMecha.imageUrl.includes('placehold.co');
  const opponentShouldUsePlaceholder = !opponentInfo?.imageUrl || opponentInfo.imageUrl.includes('placehold.co');


  return (
    <div className="space-y-8">
      <PageTitle
        title="Battle Hub"
        subtitle="Identify your Mecha by its Serial # (ID Code), then challenge opponents or scan their QR to fight."
        icon={<Swords size={36} />}
      />

      <div className="grid md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl flex items-center">
                <Fingerprint className="mr-2 h-6 w-6 text-primary" /> 1. Identify Your Mecha
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!playerMechaIdentified ? (
                <>
                  <div>
                    <Label htmlFor="mechaIdCode" className="text-sm">Enter Your Mecha Serial # (ID Code)</Label>
                    <Input
                      id="mechaIdCode"
                      type="text"
                      placeholder="e.g., mecha-xyz-123"
                      value={mechaIdCode}
                      onChange={(e) => setMechaIdCode(e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Find your Mecha's Serial # on its details page or "My Mechas" hangar.</p>
                  </div>
                  <Button onClick={handleLoadPlayerMecha} className="w-full bg-primary hover:bg-primary/90">
                    <LogIn className="mr-2 h-5 w-5" /> Load Mecha by Serial #
                  </Button>
                </>
              ) : (
                <Alert variant="default" className="border-green-500/30 bg-green-500/10">
                  <UserCheck className="h-5 w-5 text-green-400" />
                  <AlertTitle className="text-green-300">Mecha Loaded: {playerMecha?.name}</AlertTitle>
                  <AlertDescription>
                    Serial #: <span className="font-mono text-xs">{playerMecha?.id}</span><br/>
                    Class: {playerMecha?.coreClass}. Value: {playerMecha?.marketValue} VSD.
                  </AlertDescription>
                  <Button variant="outline" size="sm" onClick={handleChangeMecha} className="mt-3 w-full text-xs border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive-foreground">
                    Change Mecha
                  </Button>
                </Alert>
              )}
            </CardContent>
          </Card>

          {playerMechaIdentified && (
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="font-headline text-xl">2. Engage Opponent</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                    <Button onClick={() => { resetOpponentState(); setIsScannerOpen(true); }} className="w-full bg-accent hover:bg-accent/90" disabled={!playerMechaIdentified}>
                        <QrCode className="mr-2 h-5 w-5" /> Scan Opponent QR
                    </Button>
                </div>

                {opponentInfo && playerMechaIdentified && opponentInfo.type === 'qr' && !canStartBattle && (
                  <div className="pt-3 border-t border-border/50 mt-3 space-y-2">
                     <p className="text-sm text-center text-muted-foreground">Opponent: <span className="font-semibold text-foreground">{opponentInfo.name}</span> (Generic QR)</p>
                    <Button onClick={handlePickAFight} className="w-full bg-orange-500 hover:bg-orange-600">
                      <Coins className="mr-2 h-5 w-5" /> Pick a Fight ({PICK_A_FIGHT_COST} VSD)
                    </Button>
                  </div>
                )}

                {opponentInfo && playerMechaIdentified && (opponentInfo.type === 'sentinel' || opponentInfo.type === 'qr_mecha') && (
                     <Alert variant="default" className="border-green-500/30 bg-green-500/10 mt-2">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <AlertTitle className="text-green-300">
                            {opponentInfo.type === 'sentinel' ? 'Sentinel Challenged!' : 'Scanned Opponent Ready!'}
                        </AlertTitle>
                        <AlertDescription>
                            Ready to fight {opponentInfo.name} (Serial #: {opponentInfo.serialNumber}).
                        </AlertDescription>
                    </Alert>
                )}

                {canStartBattle && playerMechaIdentified && opponentInfo && (
                   <Button onClick={simulateBattle} size="lg" className="w-full bg-primary hover:bg-primary/80 mt-4">
                      <Swords className="mr-2 h-5 w-5" /> Start Simulated Battle
                  </Button>
                )}

                {!opponentInfo && playerMechaIdentified && (
                    <Alert variant="default" className="border-accent/30 bg-accent/10 mt-4">
                        <Info className="h-5 w-5 text-accent" />
                        <AlertTitle className="text-accent">Awaiting Opponent</AlertTitle>
                        <AlertDescription>
                            Scan an opponent's Mecha QR or select a Sentinel to challenge.
                        </AlertDescription>
                    </Alert>
                )}
              </CardContent>
            </Card>
          )}

          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Battle Log</CardTitle>
            </CardHeader>
            <CardContent>
              {battleLog.length === 0 ? (
                <p className="text-muted-foreground text-sm">No battle actions yet.</p>
              ) : (
                <ScrollArea className="h-60">
                  <div className="space-y-1">
                  {battleLog.map((log, index) => (
                    <p key={index} className="text-xs font-mono text-muted-foreground animate-fadeIn">
                      <span className="text-primary/70">&gt; </span>{log}
                    </p>
                  ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="md:col-span-2 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-center">Battle Arena</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-around gap-4 p-4">
              <div className="flex flex-col items-center text-center w-full sm:w-2/5">
                <div className={`h-48 w-full sm:h-64 relative rounded-lg overflow-hidden border-2 ${playerMechaIdentified ? 'border-blue-500/50' : 'border-muted'} shadow-lg`}>
                  {playerShouldUsePlaceholder ? (
                    <ImagePlaceholder iconType="mecha" dataAiHint="player mecha" className="w-full h-full" />
                  ) : (
                    <Image
                      src={playerDisplayMecha.imageUrl!}
                      alt={playerDisplayMecha.name}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      style={{objectFit: 'cover'}}
                      data-ai-hint="player mecha"
                    />
                  )}
                </div>
                <h3 className="mt-2 font-semibold text-lg text-blue-400">{playerDisplayMecha.name}</h3>
                {playerMechaIdentified && playerDisplayMecha.id && (
                     <p className="text-[0.65rem] font-mono text-red-400/80 flex items-center gap-1" title="Serial Number">
                        <Fingerprint size={11} />{playerDisplayMecha.id}
                    </p>
                )}
                <p className="text-xs text-muted-foreground mt-0.5">{playerDisplayMecha.coreClass} (Value: {playerDisplayMecha.marketValue} VSD)</p>
              </div>

              <p className="text-4xl font-bold text-primary animate-pulse">VS</p>

              <div className="flex flex-col items-center text-center w-full sm:w-2/5">
                 <div className={`h-48 w-full sm:h-64 relative rounded-lg overflow-hidden border-2 ${opponentInfo ? 'border-red-500/50' : 'border-muted'} shadow-lg`}>
                  {opponentShouldUsePlaceholder ? (
                     <ImagePlaceholder iconType="mecha" dataAiHint="opponent mecha" className="w-full h-full" />
                  ) : (
                    <Image
                      src={opponentInfo!.imageUrl!}
                      alt={opponentInfo?.name || "Opponent"}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      style={{objectFit: 'cover'}}
                      data-ai-hint="opponent mecha"
                    />
                  )}
                </div>
                <h3 className="mt-2 font-semibold text-lg text-red-400">{opponentInfo?.name || "Awaiting Opponent"}</h3>
                {opponentInfo && opponentInfo.serialNumber && opponentInfo.serialNumber !== 'N/A' && (
                     <p className="text-[0.65rem] font-mono text-red-400/80 flex items-center gap-1" title="Serial Number">
                        <Fingerprint size={11} />{opponentInfo.serialNumber}
                    </p>
                )}
                 <p className="text-xs text-muted-foreground mt-0.5">{opponentInfo?.mechaClass || (opponentInfo ? 'Unknown Class' : (playerMechaIdentified ? 'Select Opponent' : 'Identify Mecha First'))}</p>
              </div>
            </div>
             {!playerMechaIdentified && (
                <Alert variant="default" className="border-primary/30 bg-primary/10 mt-4">
                  <Info className="h-5 w-5 text-primary" />
                  <AlertTitle className="text-primary">Load Your Mecha</AlertTitle>
                  <AlertDescription>
                    Please identify your Mecha using the form on the left to enable battle options.
                  </AlertDescription>
                </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/80 backdrop-blur-sm mt-8">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <ShieldCheck className="mr-2 h-6 w-6 text-green-400" /> Challenge a HyperForge Sentinel (AI)
          </CardTitle>
          <CardDescription>Hone your skills against AI-controlled Mechas. Identify your Mecha first to enable challenges.</CardDescription>
        </CardHeader>
        <CardContent>
          {availableSentinels.length > 0 ? (
            <ScrollArea className="w-full">
              <div className="flex space-x-4 pb-4">
                {availableSentinels.slice(0, 5).map(sentinel => {
                  const sentinelShouldUsePlaceholder = !sentinel.imageUrl || sentinel.imageUrl.includes('placehold.co');
                  return (
                    <Card key={sentinel.id} className="w-[200px] flex-shrink-0 bg-muted/30 hover:shadow-lg">
                      <CardHeader className="p-2">
                         <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2">
                          {sentinelShouldUsePlaceholder ? (
                            <ImagePlaceholder iconType="mecha" dataAiHint="sentinel mecha" className="w-full h-full" />
                          ) : (
                            <Image src={sentinel.imageUrl!} alt={sentinel.name} fill style={{objectFit: 'cover'}} sizes="200px" data-ai-hint="sentinel mecha"/>
                          )}
                        </div>
                        <CardTitle className="text-sm font-semibold truncate">{sentinel.name}</CardTitle>
                         <p className="text-[0.6rem] font-mono text-red-400/70 flex items-center gap-0.5" title="Serial Number">
                            <Fingerprint size={10} />{sentinel.id}
                         </p>
                        <CardDescription className="text-xs mt-0.5">{sentinel.coreClass} - {sentinel.rarity}</CardDescription>
                      </CardHeader>
                      <CardContent className="p-2 pt-0">
                        <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => handleChallengeSentinel(sentinel)} disabled={!playerMechaIdentified}>
                          <Bot className="mr-1.5 h-3 w-3" /> Challenge
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </ScrollArea>
          ) : (
             <Alert variant="default" className="border-yellow-500/30 bg-yellow-500/10">
                <AlertTriangle className="h-5 w-5 text-yellow-400" />
                <AlertTitle className="text-yellow-300">Sentinels Offline</AlertTitle>
                <AlertDescription>
                    No HyperForge Sentinels available for challenge currently. Check back later.
                </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <QRScannerModal
        isOpen={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}
