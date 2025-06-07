
"use client";

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { QrCode, Swords, ShieldAlert, Info, Bot, ShieldCheck, Fingerprint, UserCheck, LogIn, Send, Coins, Loader2 } from 'lucide-react';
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

type BattleRequestStatus = 'idle' | 'pending' | 'accepted' | 'declined' | 'fight_picked';

const PICK_A_FIGHT_COST = 5; // VSD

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
  const [battleRequestStatus, setBattleRequestStatus] = useState<BattleRequestStatus>('idle');
  const [isProcessingRequest, startRequestTransition] = useTransition();


  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      setAvailableSentinels([]); 
    }
  }, []);

  const handleLoadPlayerMecha = () => {
    if (typeof window !== 'undefined') {
      if (!mechaIdCode.trim()) {
        toast({ variant: "destructive", title: "Input Required", description: "Please enter your Mecha ID Code." });
        setBattleLog(prev => [...prev, "Error: Mecha ID Code cannot be empty."]);
        setPlayerMechaIdentified(false);
        setPlayerMecha(null);
        return;
      }
  
      let foundMecha: Mecha | null = null;
      const allUserMechasMap = new Map<string, Mecha>();
  
      const storedLastForgedMechaRaw = localStorage.getItem('lastForgedMecha');
      if (storedLastForgedMechaRaw) {
        try {
          const forged = JSON.parse(storedLastForgedMechaRaw) as Mecha;
          allUserMechasMap.set(forged.id, processLoadedMecha(forged));
        } catch (e) {
          console.error("Error parsing lastForgedMecha from localStorage", e);
        }
      }
  
      const recentlyForgedRaw = localStorage.getItem('recentlyForgedMechas');
      if (recentlyForgedRaw) {
        try {
          const recentlyForgedList = JSON.parse(recentlyForgedRaw) as Mecha[];
          recentlyForgedList.forEach(mecha => {
            allUserMechasMap.set(mecha.id, processLoadedMecha(mecha));
          });
        } catch (e) {
          console.error("Error parsing recently forged mechas from localStorage", e);
        }
      }
      
      const targetId = mechaIdCode.trim();
      foundMecha = allUserMechasMap.get(targetId) || null;
  
      if (foundMecha) {
        setPlayerMecha(foundMecha);
        setPlayerMechaIdentified(true);
        setBattleLog(prev => [...prev, `Player Mecha '${foundMecha!.name}' (ID: ${targetId}) identified and ready for battle. Market Value: ${foundMecha!.marketValue} VSD.`]);
        toast({ title: "Mecha Loaded", description: `${foundMecha!.name} is ready for deployment.` });
      } else {
        setPlayerMecha(null);
        setPlayerMechaIdentified(false);
        setBattleLog(prev => [...prev, `Error: Mecha with ID '${targetId}' not found in your records.`]);
        toast({ variant: "destructive", title: "Load Failed", description: `Mecha with ID "${targetId}" not found.` });
      }
    }
  };
  
  const handleChangeMecha = () => {
    setPlayerMecha(null);
    setPlayerMechaIdentified(false);
    setMechaIdCode('');
    setOpponentInfo(null); 
    setBattleRequestStatus('idle');
    setBattleLog(prev => [...prev, "Player Mecha changed. Please identify your new Mecha."]);
  };

  const resetBattleState = () => {
    setOpponentInfo(null);
    setBattleRequestStatus('idle');
    // Optionally clear battle log for the new opponent or keep it cumulative
  };

  const handleScanSuccess = (data: string) => {
    resetBattleState();
    if (data.startsWith("MechaProfile::")) {
      const mechaId = data.split("::")[1];
      setBattleLog(prev => [...prev, `Scanned Mecha Profile: ${mechaId}. Navigating...`]);
      router.push(`/mechas/${mechaId}`);
    } else {
      setOpponentInfo({ name: data, type: 'qr', id: data });
      setBattleLog(prev => [...prev, `Selected opponent via QR: ${data}`]);
    }
    setIsScannerOpen(false);
  };

  const handleChallengeSentinel = (sentinel: Mecha) => {
    resetBattleState();
    setOpponentInfo({ 
      name: sentinel.name, 
      type: 'sentinel', 
      id: sentinel.id, 
      mechaClass: sentinel.coreClass,
      imageUrl: sentinel.imageUrl
    });
    setBattleLog(prev => [...prev, `Selected HyperForge Sentinel: ${sentinel.name}`]);
  };

  const handleSendBattleRequest = () => {
    if (!opponentInfo) return;
    setBattleRequestStatus('pending');
    setBattleLog(prev => [...prev, `Sending battle request to ${opponentInfo.name}...`]);
    toast({ title: "Request Sent", description: `Waiting for ${opponentInfo.name} to respond.`});

    startRequestTransition(() => {
        setTimeout(() => {
            const accepted = Math.random() > 0.3; // 70% chance of acceptance
            if (accepted) {
                setBattleRequestStatus('accepted');
                setBattleLog(prev => [...prev, `${opponentInfo.name} accepted your battle request!`]);
                toast({ title: "Request Accepted!", description: `Prepare for battle against ${opponentInfo.name}.` });
            } else {
                setBattleRequestStatus('declined');
                setBattleLog(prev => [...prev, `${opponentInfo.name} declined your battle request.`]);
                toast({ variant: "destructive", title: "Request Declined", description: `${opponentInfo.name} is not available for battle right now.` });
            }
        }, 2500);
    });
  };

  const handlePickAFight = () => {
    if (!opponentInfo) return;
    setBattleRequestStatus('fight_picked');
    setBattleLog(prev => [...prev, `You chose to pick a fight with ${opponentInfo.name} for ${PICK_A_FIGHT_COST} VSD (simulated).`]);
    toast({ title: "Fight Initiated!", description: `You are forcing a battle with ${opponentInfo.name}. Cost: ${PICK_A_FIGHT_COST} VSD (Simulated).` });
    // In a real system, deduct VSD here.
  };


  const saveBattleRecord = (record: BattleRecord) => {
    if (!playerMecha) return;

    let mechaToUpdate = { ...playerMecha }; 
    if (!mechaToUpdate.battleHistory) {
      mechaToUpdate.battleHistory = [];
    }
    mechaToUpdate.battleHistory.unshift(record); 
    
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
        mechaToUpdate.marketValue += 2; 
        break;
    }

    setPlayerMecha(mechaToUpdate); 
    
    const lastForgedRaw = localStorage.getItem('lastForgedMecha');
    if (lastForgedRaw) {
        try {
            const lastForged = JSON.parse(lastForgedRaw) as Mecha;
            if (lastForged.id === mechaToUpdate.id) {
                localStorage.setItem('lastForgedMecha', JSON.stringify(mechaToUpdate));
            }
        } catch (e) { console.error("Error updating lastForgedMecha", e); }
    }
    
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
    if (battleRequestStatus !== 'accepted' && battleRequestStatus !== 'fight_picked') {
      setBattleLog(prev => [...prev, "Error: Battle not authorized. Send a request or pick a fight."]);
      toast({ variant: "destructive", title: "Battle Error", description: "Battle permission not granted." });
      return;
    }
    
    setBattleLog(prev => [...prev, `--- Battle Start: ${playerMecha.name} vs ${opponentInfo.name} ---`]);
    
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
    setBattleRequestStatus('idle'); // Reset for next engagement
  };

  const playerDisplayMecha = playerMecha || { name: "Identify Your Mecha", imageUrl: "https://placehold.co/600x400.png", coreClass: "Unknown", marketValue: 0, id: '', rarity: 'Common', description: '' };

  return (
    <div className="space-y-8">
      <PageTitle
        title="Battle Hub"
        subtitle="Identify your Mecha, then challenge opponents through requests or by initiating a fight."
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
                    <Label htmlFor="mechaIdCode" className="text-sm">Enter Your Mecha ID Code</Label>
                    <Input 
                      id="mechaIdCode" 
                      type="text" 
                      placeholder="e.g., MECHA-XYZ-123 (Case Sensitive)" 
                      value={mechaIdCode}
                      onChange={(e) => setMechaIdCode(e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Find your Mecha's ID in its details page.</p>
                  </div>
                  <Button onClick={handleLoadPlayerMecha} className="w-full bg-primary hover:bg-primary/90">
                    <LogIn className="mr-2 h-5 w-5" /> Load Mecha by ID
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
                <div className="space-y-2">
                    <Button onClick={() => setIsScannerOpen(true)} className="w-full bg-accent hover:bg-accent/90" disabled={!playerMechaIdentified || isProcessingRequest}>
                        <QrCode className="mr-2 h-5 w-5" /> Scan Opponent QR
                    </Button>
                     {/* Placeholder for challenging sentinels - assuming this sets opponentInfo */}
                     {availableSentinels.length > 0 && (
                        <Button onClick={() => handleChallengeSentinel(availableSentinels[0])} className="w-full" variant="outline" disabled={!playerMechaIdentified || isProcessingRequest}>
                            Challenge First Sentinel (Demo)
                        </Button>
                     )}
                </div>

                {opponentInfo && playerMechaIdentified && battleRequestStatus === 'idle' && (
                  <div className="pt-3 border-t border-border/50 mt-3 space-y-2">
                     <p className="text-sm text-center text-muted-foreground">Opponent: <span className="font-semibold text-foreground">{opponentInfo.name}</span></p>
                    <Button onClick={handleSendBattleRequest} className="w-full bg-blue-600 hover:bg-blue-700" disabled={isProcessingRequest}>
                      {isProcessingRequest && battleRequestStatus === 'pending' ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Send className="mr-2 h-5 w-5" />}
                      Send Battle Request
                    </Button>
                    <Button onClick={handlePickAFight} className="w-full bg-orange-500 hover:bg-orange-600" disabled={isProcessingRequest}>
                      <Coins className="mr-2 h-5 w-5" /> Pick a Fight ({PICK_A_FIGHT_COST} VSD)
                    </Button>
                  </div>
                )}

                {opponentInfo && playerMechaIdentified && battleRequestStatus === 'pending' && (
                    <Alert variant="default" className="border-blue-500/30 bg-blue-500/10 mt-2 animate-pulse">
                        <Loader2 className="h-5 w-5 text-blue-400 animate-spin" />
                        <AlertTitle className="text-blue-300">Request Pending...</AlertTitle>
                        <AlertDescription>
                            Waiting for {opponentInfo.name} to respond to your battle request.
                        </AlertDescription>
                    </Alert>
                )}
                {opponentInfo && playerMechaIdentified && battleRequestStatus === 'accepted' && (
                    <Alert variant="default" className="border-green-500/30 bg-green-500/10 mt-2">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <AlertTitle className="text-green-300">Request Accepted!</AlertTitle>
                        <AlertDescription>
                            {opponentInfo.name} is ready for battle.
                        </AlertDescription>
                    </Alert>
                )}
                 {opponentInfo && playerMechaIdentified && battleRequestStatus === 'declined' && (
                    <Alert variant="destructive" className="mt-2">
                        <ShieldAlert className="h-5 w-5" />
                        <AlertTitle>Request Declined</AlertTitle>
                        <AlertDescription>
                            {opponentInfo.name} declined. Try sending another request or pick a fight.
                            <Button variant="link" size="sm" className="p-0 h-auto ml-1 text-xs" onClick={() => setBattleRequestStatus('idle')}>Try again?</Button>
                        </AlertDescription>
                    </Alert>
                )}


                {(battleRequestStatus === 'accepted' || battleRequestStatus === 'fight_picked') && playerMechaIdentified && opponentInfo && (
                   <Button onClick={simulateBattle} size="lg" className="w-full bg-primary hover:bg-primary/80 mt-4">
                      <Swords className="mr-2 h-5 w-5" /> Start Simulated Battle
                  </Button>
                )}
                
                {!opponentInfo && playerMechaIdentified && (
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
                    src={playerDisplayMecha.imageUrl || "https://placehold.co/600x400.png"}
                    alt={playerDisplayMecha.name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    style={{objectFit: 'cover'}}
                    data-ai-hint="player mecha"
                  />
                </div>
                <h3 className="mt-2 font-semibold text-lg text-blue-400">{playerDisplayMecha.name}</h3>
                <p className="text-xs text-muted-foreground">{playerDisplayMecha.coreClass} (Value: {playerDisplayMecha.marketValue} VSD)</p>
              </div>

              <p className="text-4xl font-bold text-primary animate-pulse">VS</p>

              <div className="flex flex-col items-center text-center w-full sm:w-2/5">
                 <div className={`h-48 w-full sm:h-64 relative rounded-lg overflow-hidden bg-muted border-2 ${opponentInfo ? 'border-red-500/50' : 'border-muted'} shadow-lg`}>
                  <Image
                    src={opponentInfo?.imageUrl || "https://placehold.co/600x400.png"}
                    alt={opponentInfo?.name || "Opponent"}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                    style={{objectFit: 'cover'}}
                    data-ai-hint="opponent mecha"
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
                          <Image src={sentinel.imageUrl} alt={sentinel.name} fill style={{objectFit: 'cover'}} data-ai-hint="sentinel mecha"/>
                        </div>
                        <CardTitle className="text-sm font-semibold truncate">{sentinel.name}</CardTitle>
                        <CardDescription className="text-xs">{sentinel.coreClass} - {sentinel.rarity}</CardDescription>
                      </CardHeader>
                      <CardContent className="p-2 pt-0">
                        <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => handleChallengeSentinel(sentinel)} disabled={!playerMechaIdentified || isProcessingRequest}>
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


    