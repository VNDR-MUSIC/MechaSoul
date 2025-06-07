
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { QrCode, Swords, ShieldAlert, Info, Bot, ShieldCheck } from 'lucide-react';
import { QRScannerModal } from '@/components/game/QRScannerModal';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import Image from 'next/image';
import type { Mecha, BattleRecord } from '@/lib/types';
import { initialMockMechas } from '@/lib/mockData';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';

interface OpponentInfo {
  name: string;
  type: 'qr' | 'sentinel';
  id?: string; // Sentinel ID or QR data
  mechaClass?: string;
  imageUrl?: string;
}

export default function BattlePage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [opponentInfo, setOpponentInfo] = useState<OpponentInfo | null>(null);
  const [battleLog, setBattleLog] = useState<string[]>([]);
  const router = useRouter();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const [playerMecha, setPlayerMecha] = useState<Mecha | null>(null);

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== 'undefined') {
      const storedMechaRaw = localStorage.getItem('lastForgedMecha');
      if (storedMechaRaw) {
        try {
          setPlayerMecha(JSON.parse(storedMechaRaw));
        } catch (e) {
          console.error("Error parsing player Mecha from localStorage", e);
        }
      }
    }
  }, []);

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

    const storedMechaRaw = localStorage.getItem('lastForgedMecha');
    if (storedMechaRaw) {
      try {
        let mechaToUpdate: Mecha = JSON.parse(storedMechaRaw);
        if (mechaToUpdate.id === playerMecha.id) { // Ensure it's the correct mecha
          if (!mechaToUpdate.battleHistory) {
            mechaToUpdate.battleHistory = [];
          }
          // Add to the beginning of the array and limit history size if needed
          mechaToUpdate.battleHistory.unshift(record);
          // mechaToUpdate.battleHistory = mechaToUpdate.battleHistory.slice(0, 20); // Optional: limit history size
          localStorage.setItem('lastForgedMecha', JSON.stringify(mechaToUpdate));
          setPlayerMecha(mechaToUpdate); // Update local state if needed
          toast({ title: "Battle Record Saved", description: `History updated for ${mechaToUpdate.name}.` });
        }
      } catch (e) {
        console.error("Error saving battle record to localStorage", e);
      }
    }
  };

  const simulateBattle = () => {
    if (!opponentInfo) {
      setBattleLog(prev => [...prev, "Error: No opponent selected for battle."]);
      return;
    }

    const playerMechaName = playerMecha?.name || "Your Mecha";
    const playerMechaId = playerMecha?.id || "player-default";
    
    setBattleLog(prev => [...prev, `--- Battle Start: ${playerMechaName} vs ${opponentInfo.name} ---`]);
    
    const results: BattleRecord['result'][] = ['Victory', 'Defeat', 'Draw'];
    const battleResult = results[Math.floor(Math.random() * results.length)];
    
    // Simulate turns
    let currentLog = [`${playerMechaName} engages ${opponentInfo.name}!`];
    setTimeout(() => setBattleLog(prev => [...prev, `${playerMechaName} attacks! Deals ${Math.floor(Math.random() * 50) + 10} damage.`]), 500);
    setTimeout(() => setBattleLog(prev => [...prev, `${opponentInfo.name} retaliates! Deals ${Math.floor(Math.random() * 50) + 10} damage.`]), 1000);
    setTimeout(() => {
      currentLog.push(`Critical maneuver by ${playerMechaName}!`);
      if (battleResult === 'Victory') {
        currentLog.push(`${playerMechaName} emerges VICTORIOUS!`);
      } else if (battleResult === 'Defeat') {
        currentLog.push(`${opponentInfo.name} has DEFEATED ${playerMechaName}!`);
      } else {
        currentLog.push(`The battle ends in a DRAW!`);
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
        mechaId: playerMechaId,
        mechaName: playerMechaName,
        details: opponentInfo.type === 'sentinel' ? `Fought HyperForge Sentinel` : `Scanned Opponent Challenge`
      };
      if (playerMecha) {
         saveBattleRecord(record);
      }

    }, 1500);


  };

  const playerDisplayMecha = playerMecha || { name: "Your Default Mecha", imageUrl: "https://placehold.co/300x200.png?text=PLAYER" };

  return (
    <div className="space-y-8">
      <PageTitle
        title="Battle Hub"
        subtitle="Scan QR codes or challenge AI Sentinels to test your mettle."
        icon={<Swords size={36} />}
      />

      <div className="grid md:grid-cols-3 gap-8 items-start">
        {/* Left Column: Actions & Battle Log */}
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Engage Opponent</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button onClick={() => setIsScannerOpen(true)} className="w-full bg-accent hover:bg-accent/90">
                <QrCode className="mr-2 h-5 w-5" /> Scan Challenge QR
              </Button>
              {opponentInfo && (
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
            </CardContent>
          </Card>

          <Card className="bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="font-headline text-xl">Battle Log</CardTitle>
            </CardHeader>
            <CardContent>
              {battleLog.length === 0 ? (
                <p className="text-muted-foreground text-sm">No battle actions yet.</p>
              ) : (
                <ScrollArea className="h-60 ">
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

        {/* Center Column: Battle Arena */}
        <Card className="md:col-span-2 bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-2xl text-center">Battle Arena</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-around gap-4 p-4">
              {/* Player Mecha */}
              <div className="flex flex-col items-center text-center w-full sm:w-2/5">
                <div className="h-48 w-full sm:h-64 relative rounded-lg overflow-hidden bg-muted border-2 border-blue-500/50 shadow-lg">
                  <Image
                    src={playerDisplayMecha.imageUrl || "https://placehold.co/600x400.png?text=Player"}
                    alt={playerDisplayMecha.name}
                    layout="fill"
                    objectFit="cover"
                    data-ai-hint="player mecha battle"
                  />
                </div>
                <h3 className="mt-2 font-semibold text-lg text-blue-400">{playerDisplayMecha.name}</h3>
                <p className="text-xs text-muted-foreground">{playerMecha?.coreClass || 'Default Class'}</p>
              </div>

              <p className="text-4xl font-bold text-primary animate-pulse">VS</p>

              {/* Opponent Mecha */}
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
                 <p className="text-xs text-muted-foreground">{opponentInfo?.mechaClass || (opponentInfo ? 'Unknown Class' : 'Scan or Select')}</p>
              </div>
            </div>
             {!opponentInfo && (
                <Alert variant="default" className="border-accent/30 bg-accent/10 mt-4">
                  <Info className="h-5 w-5 text-accent" />
                  <AlertTitle className="text-accent">Awaiting Engagement</AlertTitle>
                  <AlertDescription>
                    Scan an opponent's challenge QR or select a HyperForge Sentinel to initiate a battle.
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
          <CardDescription>Hone your skills against AI-controlled Mechas from the HyperForge.</CardDescription>
        </CardHeader>
        <CardContent>
          {initialMockMechas.filter(m => m.rarity !== "Founder's Legacy").length > 0 ? (
            <ScrollArea className="w-full">
              <div className="flex space-x-4 pb-4">
                {initialMockMechas.filter(m => m.rarity !== "Founder's Legacy").slice(0, 5).map(sentinel => (
                  <Card key={sentinel.id} className="w-[200px] flex-shrink-0 bg-muted/30 hover:shadow-lg">
                    <CardHeader className="p-2">
                       <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-2">
                        <Image src={sentinel.imageUrl} alt={sentinel.name} layout="fill" objectFit="cover" data-ai-hint={`${sentinel.coreClass} mecha AI`}/>
                      </div>
                      <CardTitle className="text-sm font-semibold truncate">{sentinel.name}</CardTitle>
                      <CardDescription className="text-xs">{sentinel.coreClass} - {sentinel.rarity}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-2 pt-0">
                      <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => handleChallengeSentinel(sentinel)}>
                        <Bot className="mr-1.5 h-3 w-3" /> Challenge
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <p className="text-muted-foreground">No HyperForge Sentinels available for challenge currently.</p>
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
