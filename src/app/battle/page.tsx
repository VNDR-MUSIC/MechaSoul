
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
  const router = useRouter();

  const handleScanSuccess = (data: string) => {
    setScannedData(data);
    if (data.startsWith("MechaProfile::")) {
      const mechaId = data.split("::")[1];
      setBattleLog(prev => [...prev, `Scanned Mecha Profile: ${mechaId}`]);
      setBattleLog(prev => [...prev, `Navigating to Mecha details page...`]);
      router.push(`/mechas/${mechaId}`);
    } else {
      setBattleLog(prev => [...prev, `Scanned generic QR: ${data}`]);
      setBattleLog(prev => [...prev, `Initiating battle sequence with opponent...`]);
      // Handle non-profile QR scans (e.g. direct battle challenge) if needed
    }
  };

  const handleStartBattle = () => {
    if (!scannedData || scannedData.startsWith("MechaProfile::")) {
      setBattleLog(prev => [...prev, "Error: No opponent scanned for battle, or scanned a profile."]);
      return;
    }
    setBattleLog(prev => [...prev, `Starting battle with ${scannedData}!`]);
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
                data-ai-hint="futuristic arena"
              />
              <p className="z-10 text-2xl font-bold text-white bg-black/50 p-4 rounded">VS</p>
            </div>
            {scannedData && !scannedData.startsWith("MechaProfile::") ? (
              <Alert variant="default" className="border-primary/30 bg-primary/10">
                <ShieldAlert className="h-5 w-5 text-primary" />
                <AlertTitle className="text-primary">Opponent Scanned: {scannedData}</AlertTitle>
                <AlertDescription>
                  You have successfully scanned an opponent. Prepare for battle!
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
                  Scan a Mecha's QR code to view its profile, or scan an opponent's challenge code to initiate a battle.
                </AlertDescription>
              </Alert>
            )}
             {scannedData && scannedData.startsWith("MechaProfile::") && (
                 <Alert variant="default" className="border-blue-500/30 bg-blue-500/10">
                    <Info className="h-5 w-5 text-blue-400" />
                    <AlertTitle className="text-blue-400">Profile Scan Detected</AlertTitle>
                    <AlertDescription>
                        Scanned Mecha Profile: {scannedData.split("::")[1]}. Navigating to details...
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
