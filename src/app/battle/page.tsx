"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PageTitle } from '@/components/game/PageTitle';
import { QrCode, Swords, ShieldAlert, Info } from 'lucide-react';
import { QRScannerModal } from '@/components/game/QRScannerModal';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';

export default function BattlePage() {
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannedData, setScannedData] = useState<string | null>(null);
  const [battleLog, setBattleLog] = useState<string[]>([]);

  const handleScanSuccess = (data: string) => {
    setScannedData(data);
    // Simulate loading Mecha profile or battle setup
    setBattleLog(prev => [...prev, `Scanned Mecha: ${data}`]);
    if (data.includes("MechaProfile")) {
       setBattleLog(prev => [...prev, `Loading profile for ${data.split("::")[1]}... Profile loaded.`]);
    } else {
       setBattleLog(prev => [...prev, `Initiating battle sequence with opponent...`]);
    }
  };

  const handleStartBattle = () => {
    if (!scannedData) {
      setBattleLog(prev => [...prev, "Error: No Mecha scanned for battle."]);
      return;
    }
    setBattleLog(prev => [...prev, `Starting battle with ${scannedData.split("::")[1] || 'Opponent'}!`]);
    // Simulate a few battle turns
    setTimeout(() => setBattleLog(prev => [...prev, "Turn 1: You attacked! Opponent took 25 damage."]), 1000);
    setTimeout(() => setBattleLog(prev => [...prev, "Turn 2: Opponent attacked! You took 20 damage."]), 2000);
    setTimeout(() => setBattleLog(prev => [...prev, "Turn 3: You used a special ability! Critical Hit!"]), 3000);
  }

  return (
    <div className="space-y-8">
      <PageTitle 
        title="Battle Hub" 
        subtitle="Scan QR codes to challenge opponents or view Mecha profiles."
        icon={<Swords size={36} />}
        actions={
          <Button onClick={() => setIsScannerOpen(true)} className="bg-accent hover:bg-accent/90">
            <QrCode className="mr-2 h-5 w-5" /> Scan QR Code
          </Button>
        }
      />

      <div className="grid md:grid-cols-2 gap-8 items-start">
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Battle Arena</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-64 w-full relative rounded-lg overflow-hidden bg-muted flex items-center justify-center">
              <Image 
                src="https://placehold.co/600x300.png"
                alt="Battle Arena"
                layout="fill"
                objectFit="cover"
                data-ai-hint="arena battle futuristic"
              />
              <p className="z-10 text-2xl font-bold text-white bg-black/50 p-4 rounded">VS</p>
            </div>
            {scannedData ? (
              <Alert variant="default" className="border-primary/30 bg-primary/10">
                <ShieldAlert className="h-5 w-5 text-primary" />
                <AlertTitle className="text-primary">Mecha Ready: {scannedData.split("::")[1] || 'Opponent Scanned'}</AlertTitle>
                <AlertDescription>
                  You have successfully scanned a Mecha. Prepare for battle!
                </AlertDescription>
                <Button onClick={handleStartBattle} size="sm" className="mt-3 bg-primary hover:bg-primary/80">
                  <Swords className="mr-2 h-4 w-4" /> Start Battle
                </Button>
              </Alert>
            ) : (
              <Alert variant="default" className="border-accent/30 bg-accent/10">
                <Info className="h-5 w-5 text-accent" />
                <AlertTitle className="text-accent">Awaiting Scan</AlertTitle>
                <AlertDescription>
                  Scan a Mecha's QR code to load its data and initiate a battle.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Battle Log</CardTitle>
          </CardHeader>
          <CardContent>
            {battleLog.length === 0 ? (
              <p className="text-muted-foreground">No battle actions yet. Scan a Mecha to begin.</p>
            ) : (
              <div className="h-80 space-y-2 overflow-y-auto p-2 border rounded-md bg-background">
                {battleLog.map((log, index) => (
                  <p key={index} className="text-sm font-mono text-muted-foreground animate-fadeIn">
                    <span className="text-primary/70">&gt; </span>{log}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <QRScannerModal 
        isOpen={isScannerOpen} 
        onOpenChange={setIsScannerOpen}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}
