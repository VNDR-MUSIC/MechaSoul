
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { QrCode, Swords, ShieldAlert, Info, Bot, ShieldCheck, Fingerprint, UserCheck, LogIn } from 'lucide-react';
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

interface OpponentInfo {
  name: string;
  type: 'qr' | 'sentinel';
  id?: string;
  mechaClass?: string;
  imageUrl?: string;
}

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50; // Default for Mechas without rarity (should not happen)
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

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      setAvailableSentinels([]); 
    }
  }, []);

  const handleLoadPlayerMecha = () => {
    if (typeof window !== 'undefined') {
      const storedMechaRaw = localStorage.getItem('lastForgedMecha');
      if (storedMechaRaw) {
        try {
          let loadedMecha = JSON.parse(storedMechaRaw) as Mecha;
          // Ensure marketValue exists
          if (typeof loadedMecha.marketValue !== 'number') {
            loadedMecha.marketValue = getInitialMarketValueByRarity(loadedMecha.rarity);
          }
          setPlayerMecha(loadedMecha);
          setPlayerMechaIdentified(true);
          setBattleLog(prev => [...prev, `Player Mecha '${loadedMecha.name}' identified and ready for battle. Market Value: ${loadedMecha.marketValue} VSD.`]);
          toast({ title: "Mecha Loaded", description: `${loadedMecha.name} is ready for deployment.` });
        } catch (e) {
          console.error("Error parsing player Mecha from localStorage", e);
          toast({ variant: "destructive", title: "Load Failed", description: "Could not load your Mecha data." });
          setPlayerMechaIdentified(false);
        }
      } else {
        toast({ variant: "destructive", title: "No Mecha Found", description: "No forged Mecha data found in your local storage." });
        setPlayerMechaIdentified(false);
      }
    }
  };
  
  const handleChangeMecha = () => {
    setPlayerMecha(null);
    setPlayerMechaIdentified(false);
    setOpponentInfo(null); 
    setBattleLog(prev => [...prev, "Player Mecha changed. Please identify your new Mecha."]);
  };

  const handleScanSuccess = (data: string) => {
    if (data.startsWith("MechaProfile::")) {
      const mechaId = data.split("::")[1];
      setBattleLog(prev => [...prev, `Scanned Mecha Profile: ${mechaId}. Navigating...`]);
      router.push(`/mechas/${mechaId}`);
    } else {
      setOpponentInfo({ name: data, type: 'qr', id: data });
      setBattleLog(prev => [...prev, `Scanned opponent's challenge: ${data}`]);
    }
    setIsScannerOpen(false);
  };

  const handleChallengeSentinel = (sentinel: Mecha) => {
    setOpponentInfo({ 
      name: sentinel.name, 
      type: 'sentinel', 
      id: sentinel.id, 
      mechaClass: sentinel.coreClass,
      imageUrl: sentinel.imageUrl
    });
    setBattleLog(prev => [...prev, `Challenging HyperForge Sentinel: ${sentinel.name}`]);
  };

  const saveBattleRecord = (record: BattleRecord) => {
    if (!playerMecha) return;

    let mechaToUpdate = { ...playerMecha };
    if (!mechaToUpdate.battleHistory) {
      mechaToUpdate.battleHistory = [];
    }
    mechaToUpdate.battleHistory.unshift(record); // Add new record to the beginning
    
    // Update market value
    if (typeof mechaToUpdate.marketValue !== 'number') { // Should be initialized, but safeguard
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
        mechaToUpdate.marketValue += 2;
        break;
    }

    setPlayerMecha(mechaToUpdate); // Update state for current page to reflect new value
    localStorage.setItem('lastForgedMecha', JSON.stringify(mechaToUpdate)); 
    
    const recentlyForgedRaw = localStorage.getItem('recentlyForgedMechas');
    if (recentlyForgedRaw) {
        try {
            let recentlyForged: Mecha[] = JSON.parse(recentlyForgedRaw);
            const index = recentlyForged.findIndex(m => m.id === mechaToUpdate.id);
            if (index !== -1) {
                recentlyForged[index] = mechaToUpdate;
                localStorage.setItem('recentlyForgedMechas', JSON.stringify(recentlyForged));
            }
        } catch (e) {
            console.error("Error updating battle record in recentlyForgedMechas", e);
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
    
    setBattleLog(prev => [...prev, `--- Battle Start: ${playerMecha.name} vs ${opponentInfo.name} ---`]);
    
    const results: BattleRecord['result'][] = ['Victory', 'Defeat', 'Draw'];
    const battleResult = results[Math.floor(Math.random() * results.length)];
    
    let currentLog = [`${playerMecha.name} engages ${opponentInfo.name}!`];
    setTimeout(() => setBattleLog(prev => [...prev, `${playerMecha.name} attacks! Deals ${Math.floor(Math.random() * 50) + 10} damage.`]), 500);
    setTimeout(() => setBattleLog(prev => [...prev, `${opponentInfo.name} retaliates! Deals ${Math.floor(Math.random() * 50) + 10} damage.`]), 1000);
    setTimeout(() => {
      currentLog.push(`Critical maneuver by ${playerMecha.name}!`);
      if (battleResult === 'Victory') {
        currentLog.push(`${playerMecha.name} emerges VICTORIOUS! Market Value Increased.`);
      } else if (battleResult === 'Defeat') {
        currentLog.push(`${opponentInfo.name} has DEFEATED ${playerMecha.name}! Market Value slightly increased.`);
      } else {
        currentLog.push(`The battle ends in a DRAW! Market Value increased.`);
      }
      currentLog.push(`--- Battle End ---`);
      setBattleLog(prev => [...prev, ...currentLog.slice(prev.length - battleLog.length)]);

      const record: BattleRecord = {
        id: crypto.randomUUID(),
        opponentName: opponentInfo.name,
        opponentImageUrl: opponentInfo.type === 'sentinel' ? opponentInfo.imageUrl : undefined,
        opponentMechaClass: opponentInfo.type === 'sentinel' ? opponentInfo.mechaClass : 'Unknown Class',
        result: battleResult,
        date: new Date().toISOString(),
        mechaId: playerMecha.id,
        mechaName: playerMecha.name,
        details: opponentInfo.type === 'sentinel' ? `Fought HyperForge Sentinel` : `Scanned Opponent Challenge`
      };
      saveBattleRecord(record);

    }, 1500);
  };

  const playerDisplayMecha = playerMecha || { name: "Identify Your Mecha", imageUrl: "https://placehold.co/600x400.png?text=PLAYER", coreClass: "Unknown", marketValue: 0 };

  return (
    <div className="space-y-8">
      <PageTitle
        title="Battle Hub"
        subtitle="Identify your Mecha, then scan QR codes or challenge AI Sentinels."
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
                    <Label htmlFor="mechaIdCode" className="text-sm">Enter Your Mecha ID Code (Conceptual)</Label>
                    <Input 
                      id="mechaIdCode" 
                      type="text" 
                      placeholder="e.g., MECHA-XYZ-123" 
                      value={mechaIdCode}
                      onChange={(e) => setMechaIdCode(e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">For now, this loads your last forged Mecha.</p>
                  </div>
                  <Button onClick={handleLoadPlayerMecha} className="w-full bg-primary hover:bg-primary/90">
                    <LogIn className="mr-2 h-5 w-5" /> Load Mecha
                  </Button>
                </>
              ) : (
                <Alert variant="default" className="border-green-500/30 bg-green-500/10">
                  <UserCheck className="h-5 w-5 text-green-400" />
                  <AlertTitle className="text-green-300">Mecha Loaded: {playerMecha?.name}</AlertTitle>
                  <AlertDescription>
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
                <Button onClick={() => setIsScannerOpen(true)} className="w-full bg-accent hover:bg-accent/90" disabled={!playerMechaIdentified}>
                  <QrCode className="mr-2 h-5 w-5" /> Scan Challenge QR
                </Button>
                {opponentInfo && playerMechaIdentified && (
                   <Button onClick={simulateBattle} size="lg" className="w-full bg-primary hover:bg-primary/80 mt-2">
                      <Swords className="mr-2 h-5 w-5" /> Start Simulated Battle
                  </Button>
                )}
                {opponentInfo && (
                  <Alert variant="default" className="border-primary/30 bg-primary/10 mt-2">
                    <ShieldAlert className="h-5 w-5 text-primary" />
                    <AlertTitle className="text-primary">Opponent: {opponentInfo.name}</AlertTitle>
                    <AlertDescription>
                      {opponentInfo.type === 'qr' ? `Scanned QR Challenge.` : `Challenging Sentinel: ${opponentInfo.mechaClass || 'Unknown Class'}`}
                    </AlertDescription>
                  </Alert>
                )}
                 {!opponentInfo && (
                    <Alert variant="default" className="border-accent/30 bg-accent/10 mt-4">
                        <Info className="h-5 w-5 text-accent" />
                        <AlertTitle className="text-accent">Awaiting Opponent</AlertTitle>
                        <AlertDescription>
                            Scan a QR or select a Sentinel to challenge.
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
                <div className={`h-48 w-full sm:h-64 relative rounded-lg overflow-hidden bg-muted border-2 ${playerMechaIdentified ? 'border-blue-500/50' : 'border-muted'} shadow-lg`}>
                  <Image
                    src={playerDisplayMecha.imageUrl || "https://placehold.co/600x400.png?text=Player"}
                    alt={playerDisplayMecha.name}
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="player mecha battle"
                  />
                </div>
                <h3 className="mt-2 font-semibold text-lg text-blue-400">{playerDisplayMecha.name}</h3>
                <p className="text-xs text-muted-foreground">{playerDisplayMecha.coreClass} (Value: {playerDisplayMecha.marketValue} VSD)</p>
              </div>

              <p className="text-4xl font-bold text-primary animate-pulse">VS</p>

              <div className="flex flex-col items-center text-center w-full sm:w-2/5">
                 <div className={`h-48 w-full sm:h-64 relative rounded-lg overflow-hidden bg-muted border-2 ${opponentInfo ? 'border-red-500/50' : 'border-muted'} shadow-lg`}>
                  <Image
                    src={opponentInfo?.imageUrl || "https://placehold.co/600x400.png?text=Opponent"}
                    alt={opponentInfo?.name || "Opponent"}
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="opponent mecha battle"
                  />
                </div>
                <h3 className="mt-2 font-semibold text-lg text-red-400">{opponentInfo?.name || "Awaiting Opponent"}</h3>
                 <p className="text-xs text-muted-foreground">{opponentInfo?.mechaClass || (opponentInfo ? 'Unknown Class' : (playerMechaIdentified ? 'Select Opponent' : 'Identify Mecha First'))}</p>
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

      {playerMechaIdentified && (
        <Card className="bg-card/80 backdrop-blur-sm mt-8">
          <CardHeader>
            <CardTitle className="font-headline text-xl flex items-center">
              <ShieldCheck className="mr-2 h-6 w-6 text-green-400" /> Challenge a HyperForge Sentinel (AI)
            </CardTitle>
            <CardDescription>Hone your skills against AI-controlled Mechas from the HyperForge. (Requires Player Mecha to be identified)</CardDescription>
          </CardHeader>
          <CardContent>
            {availableSentinels.length > 0 ? (
              <ScrollArea className="w-full">
                <div className="flex space-x-4 pb-4">
                  {availableSentinels.slice(0, 5).map(sentinel => (
                    <Card key={sentinel.id} className="w-[200px] flex-shrink-0 bg-muted/30 hover:shadow-lg">
                      <CardHeader className="p-2">
                         <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2">
                          <Image src={sentinel.imageUrl} alt={sentinel.name} layout="fill" objectFit="cover" data-ai-hint={`${sentinel.coreClass} mecha AI`}/>
                        </div>
                        <CardTitle className="text-sm font-semibold truncate">{sentinel.name}</CardTitle>
                        <CardDescription className="text-xs">{sentinel.coreClass} - {sentinel.rarity}</CardDescription>
                      </CardHeader>
                      <CardContent className="p-2 pt-0">
                        <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => handleChallengeSentinel(sentinel)} disabled={!playerMechaIdentified}>
                          <Bot className="mr-1.5 h-3 w-3" /> Challenge
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-muted-foreground">No HyperForge Sentinels available for challenge currently. More may be added as you forge Mechas or via updates.</p>
            )}
          </CardContent>
        </Card>
      )}


      <QRScannerModal
        isOpen={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}
