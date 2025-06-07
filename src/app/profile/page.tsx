
"use client";

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, User, DownloadCloud, Loader2, Info } from 'lucide-react';
import Image from 'next/image';
import type { Mecha, Pilot, HangarData, SanitizedMecha, SanitizedPilot } from '@/lib/types';

const QR_CODE_DATA_PREFIX = "MechaSoulHangarData::";
const MAX_QR_DATA_LENGTH_APPROX = 2000; // Conservative limit for QR data string length

const sanitizePilotForExport = (pilot: Pilot): SanitizedPilot => {
  const { avatarUrl, voiceLines, ...rest } = pilot;
  return rest;
};

const sanitizeMechaForExport = (mecha: Mecha): SanitizedMecha => {
  const { imageUrl, qrCodeUrl, voiceLines, pilot, ...rest } = mecha;
  return {
    ...rest,
    pilot: pilot ? sanitizePilotForExport(pilot) : undefined,
  };
};

export default function ProfilePage() {
  const [isClient, setIsClient] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const gatherHangarData = (): HangarData | null => {
    if (typeof window === 'undefined') return null;

    const allMechasMap = new Map<string, Mecha>();
    const allPilotsMap = new Map<string, Pilot>();

    // Load Mechas
    const storedLastForgedMechaRaw = localStorage.getItem('lastForgedMecha');
    if (storedLastForgedMechaRaw) {
      try {
        const mecha = JSON.parse(storedLastForgedMechaRaw) as Mecha;
        allMechasMap.set(mecha.id, mecha);
      } catch (e) { console.error("Error parsing lastForgedMecha", e); }
    }
    const recentlyForgedMechasRaw = localStorage.getItem('recentlyForgedMechas');
    if (recentlyForgedMechasRaw) {
      try {
        const mechas = JSON.parse(recentlyForgedMechasRaw) as Mecha[];
        mechas.forEach(m => allMechasMap.set(m.id, m));
      } catch (e) { console.error("Error parsing recentlyForgedMechas", e); }
    }

    // Load Pilots
    const storedLastForgedPilotRaw = localStorage.getItem('lastForgedPilot');
    if (storedLastForgedPilotRaw) {
      try {
        const pilot = JSON.parse(storedLastForgedPilotRaw) as Pilot;
        allPilotsMap.set(pilot.id, pilot);
      } catch (e) { console.error("Error parsing lastForgedPilot", e); }
    }
    const recentlyForgedPilotsRaw = localStorage.getItem('recentlyForgedPilots');
    if (recentlyForgedPilotsRaw) {
      try {
        const pilots = JSON.parse(recentlyForgedPilotsRaw) as Pilot[];
        pilots.forEach(p => allPilotsMap.set(p.id, p));
      } catch (e) { console.error("Error parsing recentlyForgedPilots", e); }
    }
    
    const sanitizedMechas = Array.from(allMechasMap.values()).map(sanitizeMechaForExport);
    const sanitizedPilots = Array.from(allPilotsMap.values()).map(sanitizePilotForExport);

    setTotalItems(sanitizedMechas.length + sanitizedPilots.length);

    return {
      mechas: sanitizedMechas,
      pilots: sanitizedPilots,
      exportTimestamp: new Date().toISOString(),
    };
  };

  const handleGenerateQrCode = () => {
    setError(null);
    setQrCodeUrl(null);
    setIsGeneratingQr(true);

    const hangarData = gatherHangarData();
    if (!hangarData || (hangarData.mechas.length === 0 && hangarData.pilots.length === 0)) {
      setError("No Mechas or Pilots found in your hangar to export.");
      setIsGeneratingQr(false);
      return;
    }

    try {
      const jsonData = JSON.stringify(hangarData);
      const prefixedData = QR_CODE_DATA_PREFIX + jsonData;

      if (prefixedData.length > MAX_QR_DATA_LENGTH_APPROX) {
        setError(`Hangar data is too large for a single QR code (approx. ${prefixedData.length} chars; limit ~${MAX_QR_DATA_LENGTH_APPROX}). Reduce hangar size or this feature may not work reliably.`);
        setIsGeneratingQr(false);
        return;
      }

      const encodedData = encodeURIComponent(prefixedData);
      // Using a larger size for better scannability of potentially dense QR codes
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodedData}`);
    } catch (e) {
      console.error("Error generating QR code data:", e);
      setError("Failed to prepare data for QR code generation.");
    } finally {
      setIsGeneratingQr(false);
    }
  };

  if (!isClient) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Profile...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageTitle
        title="Profile & Hangar Data"
        subtitle="Manage your MechaSoul identity and export your hangar data."
        icon={<User size={36} />}
      />

      <Card className="bg-card/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="font-headline text-xl flex items-center">
            <DownloadCloud className="mr-2 h-6 w-6 text-primary" /> Export Hangar Data to QR Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-muted-foreground">
            Generate a QR code containing your Mecha and Pilot data (excluding images and audio files).
            You can use this QR code to potentially transfer or backup your hangar information.
            Currently, your hangar contains {totalItems} item(s).
          </p>
          
          <Alert variant="default" className="border-accent/30 bg-accent/10">
            <Info className="h-5 w-5 text-accent" />
            <AlertTitle className="text-accent">Important Notes</AlertTitle>
            <AlertDescription>
              <ul className="list-disc list-inside text-sm">
                <li>This QR code exports textual and statistical data only. Images and audio are NOT included due to size limitations.</li>
                <li>If your hangar is very large, the generated QR code might become too dense to scan reliably or may exceed data limits for generation.</li>
                <li>The functionality to *import* this QR data into another game instance is not yet implemented. This is an export-only feature for now.</li>
              </ul>
            </AlertDescription>
          </Alert>

          <Button onClick={handleGenerateQrCode} disabled={isGeneratingQr} className="w-full sm:w-auto">
            {isGeneratingQr ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <QrCode className="mr-2 h-5 w-5" />
            )}
            Generate Hangar QR Code
          </Button>

          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-5 w-5" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {qrCodeUrl && !error && (
            <div className="mt-6 p-4 border rounded-md bg-muted/30 flex flex-col items-center">
              <h3 className="text-lg font-semibold mb-2 text-foreground">Your Hangar QR Code:</h3>
              <div className="p-2 bg-white rounded-md inline-block shadow-md">
                <Image
                  src={qrCodeUrl}
                  alt="Hangar Data QR Code"
                  width={350}
                  height={350}
                  data-ai-hint="hangar data"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Scan this code. Note: Importing this data is not yet supported.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
