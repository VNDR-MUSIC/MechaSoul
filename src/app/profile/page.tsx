
"use client";

import { useState, useEffect, useCallback } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { QrCode, User, DownloadCloud, Loader2, Info, AlertTriangle, Wallet, CheckCircle, UploadCloud, Gift, Send, History, LogIn, Save, ImageIcon } from 'lucide-react';
import Image from 'next/image';
import type { Mecha, Pilot, HangarData, SanitizedMecha, SanitizedPilot, UserProfileData, RevenueEvent } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { QRScannerModal } from '@/components/game/QRScannerModal';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getRevenueEventsForUser } from '@/lib/revenue-actions';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';


const QR_CODE_DATA_PREFIX = "MechaSoulHangarData::";
const MAX_QR_DATA_LENGTH_APPROX = 2000;
const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const REFERRAL_REWARD = 15; // VSD Lite

const sanitizePilotForExport = (pilot: Pilot): SanitizedPilot => {
  const { avatarUrl, voiceLines, createdAt, updatedAt, userId, ...rest } = pilot;
  return rest;
};

const sanitizeMechaForExport = (mecha: Mecha): SanitizedMecha => {
  const { imageUrl, qrCodeUrl, voiceLines, pilots, pilotIds, createdAt, updatedAt, userId, tokenId, contractAddress, transactionHash, tokenURI, statBoost, owner, walletAddress, ...rest } = mecha;
  return {
    ...rest,
    pilots: pilots ? pilots.map(sanitizePilotForExport) : [],
    minted: mecha.minted, // Keep minted status
  };
};

export default function ProfilePage() {
  const [isClient, setIsClient] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalItems, setTotalItems] = useState(0);
  const { user, userProfile, linkWallet, addVsdLite, loading: authLoading, updateUserProfileImage } = useAuth();
  const { toast } = useToast();

  const [isLinkingWallet, setIsLinkingWallet] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  
  const [referralEmail, setReferralEmail] = useState('');
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  
  const [revenueEvents, setRevenueEvents] = useState<RevenueEvent[]>([]);
  const [isLoadingActivity, setIsLoadingActivity] = useState(false);
  
  const [newAvatarUrl, setNewAvatarUrl] = useState('');
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);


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
  
   const handleScanSuccess = (data: string) => {
    setIsScannerOpen(false);
    if (data.startsWith(QR_CODE_DATA_PREFIX)) {
        try {
            const jsonData = data.substring(QR_CODE_DATA_PREFIX.length);
            const parsedData: HangarData = JSON.parse(jsonData);
            toast({
                title: "Import Scan Successful (Simulated)",
                description: `Successfully scanned hangar data with ${parsedData.mechas.length} Mechas and ${parsedData.pilots.length} Pilots.`,
            });
            // Here you would implement the logic to actually import/merge this data
            // For now, we just show a success message.
        } catch (e) {
            toast({ variant: 'destructive', title: "Import Failed", description: "Could not parse the hangar data from the QR code." });
        }
    } else {
      toast({ variant: 'destructive', title: "Invalid QR Code", description: "This does not appear to be a valid MechaSoul Hangar QR code." });
    }
  };

  const handleLinkWallet = async () => {
    setIsLinkingWallet(true);
    setError(null);
    
    const ethereum = (window as any).ethereum;
    if (!ethereum) {
      toast({
        variant: 'destructive',
        title: 'MetaMask Not Found',
        description: 'Please install the MetaMask browser extension to link your wallet.',
      });
      setError('MetaMask extension is not installed.');
      setIsLinkingWallet(false);
      return;
    }

    try {
      const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
      const walletAddress = accounts[0];

      if (!walletAddress) {
        throw new Error('No wallet address returned from MetaMask.');
      }
      
      const simulatedSignature = `0xsimulatedsignature${Math.random().toString(36).substring(2)}`;
      
      await linkWallet(walletAddress, simulatedSignature);

    } catch (e: any) {
      console.error("Error during wallet linking:", e);
      let errorMessage = "An unknown error occurred during wallet linking.";
      if (e.message) {
        errorMessage = e.message;
      }
      if (e.code === 4001) { // EIP-1193 user-rejected-request error
        errorMessage = "Wallet connection request was rejected by the user.";
      }
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Wallet Link Failed',
        description: errorMessage,
      });
    } finally {
      setIsLinkingWallet(false);
    }
  };
  
  const handleSendInvite = async () => {
    if (!referralEmail || !user) return;
    setIsSendingInvite(true);
    // In a real app, this would trigger a backend service to send an email.
    // Here, we simulate it and give the user their reward immediately.
    await new Promise(resolve => setTimeout(resolve, 1000));
    await addVsdLite(REFERRAL_REWARD, false);

    toast({
        title: "Invitation Sent (Simulated)",
        description: `Your invitation has been sent to ${referralEmail}. You have been awarded ${REFERRAL_REWARD} VSD Lite as a thank you!`
    });
    setReferralEmail('');
    setIsSendingInvite(false);
  }

  const loadUserActivity = useCallback(async () => {
    if (!user) return;
    setIsLoadingActivity(true);
    try {
        const events = await getRevenueEventsForUser(user.uid);
        setRevenueEvents(events);
    } catch(e) {
        toast({ variant: 'destructive', title: "Activity Error", description: "Could not load your transaction history." });
    } finally {
        setIsLoadingActivity(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (isClient && user) {
      gatherHangarData().then(data => {
        if (data) {
          setTotalItems(data.mechas.length + data.pilots.length);
        } else {
          setTotalItems(0);
        }
      });
      loadUserActivity();
    } else if (isClient && !user) {
        setTotalItems(0);
        setRevenueEvents([]);
    }
  }, [isClient, user, loadUserActivity]);
  
  const handleUpdateAvatar = async () => {
      if (!newAvatarUrl.trim()) {
          toast({ variant: 'destructive', title: 'Invalid URL', description: 'Please enter a valid image URL.' });
          return;
      }
      setIsUpdatingAvatar(true);
      try {
          await updateUserProfileImage(newAvatarUrl);
          toast({ title: 'Avatar Updated!', description: 'Your profile image has been successfully changed.' });
          setNewAvatarUrl('');
      } catch (error) {
          toast({ variant: 'destructive', title: 'Update Failed', description: (error as Error).message });
      } finally {
          setIsUpdatingAvatar(false);
      }
  };


  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="mt-4 text-xl text-muted-foreground">Loading Profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
        <div className="space-y-8">
            <PageTitle
                title="My Profile & Dashboard"
                subtitle="Manage your MechaSoul identity and view your activity."
                icon={<User size={36} />}
            />
            <Alert variant="default" className="border-accent/30 bg-accent/10">
                <LogIn className="h-5 w-5 text-accent" />
                <AlertTitle className="text-accent">Authentication Required</AlertTitle>
                <AlertDescription>
                    You must be signed in to view your profile. Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to continue.
                </AlertDescription>
            </Alert>
        </div>
    );
  }

  return (
    <TooltipProvider>
    <div className="space-y-8">
      <PageTitle
        title="My Profile & Dashboard"
        subtitle="Manage your MechaSoul identity, link your wallet, and view your activity."
        icon={<User size={36} />}
      />

        <div className="grid lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-1 space-y-8">
                 <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="font-headline text-xl flex items-center"><ImageIcon className="mr-2 h-6 w-6 text-primary" /> Profile Image</CardTitle>
                        <CardDescription>Update your public avatar.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-4">
                            <Image src={userProfile?.photoURL || '/default-avatar.png'} alt="Current Avatar" width={64} height={64} className="rounded-full border-2 border-primary pointer-events-none" data-ai-hint="user avatar" />
                            <div className="flex-grow space-y-1">
                                 <Label htmlFor="avatar-url">New Avatar URL</Label>
                                 <Input id="avatar-url" type="url" placeholder="https://example.com/image.png" value={newAvatarUrl} onChange={(e) => setNewAvatarUrl(e.target.value)} disabled={isUpdatingAvatar} />
                            </div>
                        </div>
                        <Button onClick={handleUpdateAvatar} disabled={isUpdatingAvatar || !newAvatarUrl} className="w-full">
                            {isUpdatingAvatar ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                            Save Avatar
                        </Button>
                    </CardContent>
                </Card>
                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                    <CardTitle className="font-headline text-xl flex items-center">
                        <Wallet className="mr-2 h-6 w-6 text-primary" /> Link Polygon Wallet
                    </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    {userProfile?.walletAddress ? (
                        <Alert variant="default" className="border-green-500/30 bg-green-500/10">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <AlertTitle className="text-green-300">Wallet Linked!</AlertTitle>
                        <AlertDescription>
                            Your wallet <span className="font-mono text-xs text-green-200">{userProfile.walletAddress.substring(0,6)}...{userProfile.walletAddress.substring(userProfile.walletAddress.length-4)}</span> is now associated with your account.
                        </AlertDescription>
                        </Alert>
                    ) : (
                        <>
                        <p className="text-muted-foreground">
                            Link your Polygon wallet (e.g., MetaMask) to enable NFT minting and other future blockchain interactions.
                        </p>
                        <Tooltip>
                            <TooltipTrigger asChild>
                            <Button onClick={handleLinkWallet} disabled={isLinkingWallet} className="w-full sm:w-auto">
                                {isLinkingWallet ? (
                                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                ) : (
                                <Wallet className="mr-2 h-5 w-5" />
                                )}
                                Link Wallet with MetaMask
                            </Button>
                            </TooltipTrigger>
                            <TooltipContent><p>Connect your Web3 wallet to your game account.</p></TooltipContent>
                        </Tooltip>
                        </>
                    )}
                    </CardContent>
                </Card>

                <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="font-headline text-xl flex items-center"><Gift className="mr-2 h-6 w-6 text-primary" /> Refer a Friend</CardTitle>
                        <CardDescription>Invite a friend to join the HyperForge Protocol and earn a reward of {REFERRAL_REWARD} VSD Lite!</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label htmlFor="referral-email">Friend's Email Address</Label>
                            <div className="flex gap-2 mt-1">
                                <Input id="referral-email" type="email" placeholder="pilot@example.com" value={referralEmail} onChange={(e) => setReferralEmail(e.target.value)} disabled={isSendingInvite} />
                                <Button onClick={handleSendInvite} disabled={isSendingInvite || !referralEmail}>
                                    {isSendingInvite ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                 <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                    <CardTitle className="font-headline text-xl flex items-center">
                        <DownloadCloud className="mr-2 h-6 w-6 text-primary" /> Hangar Data
                    </CardTitle>
                    <CardDescription>
                        Your cloud hangar currently contains {totalItems} item(s). You can export/import this data via QR code.
                    </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                <div className="flex-1">
                                    <Button onClick={handleGenerateQrCode} disabled={isGeneratingQr || !user || totalItems === 0} className="w-full">
                                        {isGeneratingQr ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <DownloadCloud className="mr-2 h-5 w-5" />}
                                        Export to QR
                                    </Button>
                                </div>
                                </TooltipTrigger>
                                {totalItems === 0 && <TooltipContent><p>You must have at least one Mecha or Pilot to export.</p></TooltipContent>}
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                <Button onClick={() => setIsScannerOpen(true)} disabled={!user} variant="outline" className="flex-1">
                                    <UploadCloud className="mr-2 h-5 w-5"/>
                                    Import from QR
                                </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>Scan another player's Hangar QR code to simulate importing their data.</p></TooltipContent>
                            </Tooltip>
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="lg:col-span-2 space-y-8">
                 <Card className="bg-card/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle className="font-headline text-xl flex items-center">
                            <History className="mr-2 h-6 w-6 text-primary" /> My VSD Lite Activity
                        </CardTitle>
                        <CardDescription>A log of your recent VSD Lite transactions.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {isLoadingActivity ? (
                            <div className="flex items-center justify-center py-10">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        ) : revenueEvents.length === 0 ? (
                            <p className="text-muted-foreground text-center py-10">No transaction history found.</p>
                        ) : (
                            <ScrollArea className="h-96">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Details</TableHead>
                                            <TableHead className="text-right">Amount</TableHead>
                                            <TableHead className="text-right">Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {revenueEvents.map(event => (
                                            <TableRow key={event.id} className="text-sm">
                                                <TableCell className="font-medium capitalize">{event.eventType.replace(/_/g, ' ')}</TableCell>
                                                <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">{event.details}</TableCell>
                                                <TableCell className="text-right font-mono">{event.eventType.startsWith('scrap') || event.eventType === 'vsd_purchase' ? '+' : '-'}{event.amount}</TableCell>
                                                <TableCell className="text-right text-xs text-muted-foreground">
                                                     {event.createdAt ? formatDistanceToNow(parseISO(event.createdAt as string), { addSuffix: true }) : 'N/A'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </ScrollArea>
                        )}
                    </CardContent>
                 </Card>
                 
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
                        className="pointer-events-none"
                        data-ai-hint="hangar data"
                        />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 text-center">
                        Scan this code to export/import your hangar data.
                    </p>
                    </div>
                )}
            </div>
        </div>
    </div>
    <QRScannerModal
        isOpen={isScannerOpen}
        onOpenChange={setIsScannerOpen}
        onScanSuccess={handleScanSuccess}
    />
    </TooltipProvider>
  );
}
