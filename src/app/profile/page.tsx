
"use client";

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { QrCode, User, DownloadCloud, Loader2, Info, AlertTriangle } from 'lucide-react'; // Added AlertTriangle
import Image from 'next/image';
import type { Mecha, Pilot, HangarData, SanitizedMecha, SanitizedPilot } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';

const QR_CODE_DATA_PREFIX = "MechaSoulHangarData::";
const MAX_QR_DATA_LENGTH_APPROX = 2000; // Conservative limit for QR data string length
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';

const sanitizePilotForExport = (pilot: Pilot): SanitizedPilot => {
  const { avatarUrl, voiceLines, createdAt, updatedAt, userId, ...rest } = pilot;
  return rest;
};

const sanitizeMechaForExport = (mecha: Mecha): SanitizedMecha => {
  const { imageUrl, qrCodeUrl, voiceLines, pilot, createdAt, updatedAt, userId, ...rest } = mecha;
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
  const { user } = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const gatherHangarData = async (): Promise<HangarData | null> => {
    if (!isClient || !db) return null;
    if (!user) {
      setError("Please sign in to export your hangar data.");
      return null;
    }

    const mechasQuery = query(collection(db, MECHA_COLLECTION_NAME), where("userId", "==", user.uid));
    const pilotsQuery = query(collection(db, PILOT_COLLECTION_NAME), where("userId", "==", user.uid));

    try {
      const mechaSnapshots = await getDocs(mechasQuery);
      const pilotSnapshots = await getDocs(pilotsQuery);

      const mechas: Mecha[] = mechaSnapshots.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as Mecha));
      const pilots: Pilot[] = pilotSnapshots.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as Pilot));

      const sanitizedMechas = mechas.map(sanitizeMechaForExport);
      const sanitizedPilots = pilots.map(sanitizePilotForExport);

      setTotalItems(sanitizedMechas.length + sanitizedPilots.length);

      return {
        mechas: sanitizedMechas,
        pilots: sanitizedPilots,
        exportTimestamp: new Date().toISOString(),
      };
    } catch (fetchError) {
      console.error("Error fetching hangar data from Firestore:", fetchError);
      setError("Could not fetch your hangar data from the cloud.");
      return null;
    }
  };

  const handleGenerateQrCode = async () => {
    setError(null);
    setQrCodeUrl(null);
    setIsGeneratingQr(true);

    const hangarData = await gatherHangarData();
    if (!hangarData) {
      // Error state already set by gatherHangarData or user not signed in
      setIsGeneratingQr(false);
      return;
    }

    if (hangarData.mechas.length === 0 && hangarData.pilots.length === 0) {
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
      setQrCodeUrl(`https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodedData}`);
    } catch (e) {
      console.error("Error generating QR code data:", e);
      setError("Failed to prepare data for QR code generation.");
    } finally {
      setIsGeneratingQr(false);
    }
  };

  useEffect(() => {
    // Update total items count when user changes or on initial load if user is present
    if (isClient && user) {
      gatherHangarData().then(data => {
        if (data) {
          setTotalItems(data.mechas.length + data.pilots.length);
        } else {
          setTotalItems(0);
        }
      });
    } else if (isClient && !user) {
        setTotalItems(0); // Reset if user logs out
    }
  }, [isClient, user]); // Re-run when user state changes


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

      {!user ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Sign In Required</AlertTitle>
          <AlertDescription>
            Please sign in to view your profile and export your hangar data.
          </AlertDescription>
        </Alert>
      ) : (
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="font-headline text-xl flex items-center">
              <DownloadCloud className="mr-2 h-6 w-6 text-primary" /> Export Hangar Data to QR Code
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground">
              Generate a QR code containing your Mecha and Pilot data from the cloud (excluding images and audio files).
              You can use this QR code to potentially transfer or backup your hangar information.
              Your cloud hangar currently contains {totalItems} item(s).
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

            <Button onClick={handleGenerateQrCode} disabled={isGeneratingQr || !user} className="w-full sm:w-auto">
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
      )}
    </div>
  );
}
