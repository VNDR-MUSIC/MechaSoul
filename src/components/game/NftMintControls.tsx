
"use client";

import type { Mecha, MechaMetadata } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Loader2, CheckCircle, AlertTriangle, Info, Link as LinkIcon } from 'lucide-react';
import { useState, useTransition } from 'react';
import { useToast } from '@/hooks/use-toast';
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
import Image from 'next/image';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { db } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { generateNftMetadata, simulateMintOnPolygon, processMintEvent } from '@/lib/actions'; // Import new actions

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const NFT_MINT_COST = 2; // VSD Lite
// const SIMULATED_CONTRACT_ADDRESS = "0xMSF001...SimulatedMechaNFT"; // Will get from simulateMintOnPolygon

interface NftMintControlsProps {
  mecha: Mecha;
  onMintSuccess: (updatedMecha: Mecha) => void;
}

export function NftMintControls({ mecha, onMintSuccess }: NftMintControlsProps) {
  const [isMinting, startMintTransition] = useTransition();
  const { toast } = useToast();
  const { user, userProfile, vsdLiteBalance, spendVsdLite } = useAuth();

  const isCommonMecha = mecha.rarity === 'Common';

  const handleMint = () => {
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please sign in to mint an NFT." });
      return;
    }
    if (!userProfile?.walletAddress) {
      toast({ variant: "destructive", title: "Wallet Not Linked", description: "Please link your Polygon wallet in your profile to mint NFTs."});
      // TODO: Add a button/link here to guide user to profile or wallet linking.
      return;
    }
    if (isCommonMecha) {
      toast({
        variant: "destructive",
        title: "Minting Not Allowed",
        description: "Common rarity Mechas cannot be minted as NFTs.",
      });
      return;
    }
    if (vsdLiteBalance < NFT_MINT_COST) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${NFT_MINT_COST} VSD Lite to mint this Mecha. Your balance: ${vsdLiteBalance}.` });
      return;
    }
    if (!db) {
        toast({ variant: "destructive", title: "Database Error", description: "Firestore not available." });
        return;
    }

    startMintTransition(async () => {
      const spent = await spendVsdLite(NFT_MINT_COST);
      if (!spent) {
        return; // spendVsdLite handles its own toast
      }

      try {
        // 1. Simulate Metadata Generation (and conceptual IPFS upload for metadata)
        const nftMetadata: MechaMetadata = await generateNftMetadata(mecha);
        const tokenURISimulated = `ipfs://simulated-metadata-cid-for-${mecha.id}`; // Placeholder for metadata IPFS URI

        // 2. Simulate Minting Transaction on Polygon
        const mintResult = await simulateMintOnPolygon(
          userProfile.walletAddress!, // User's linked Polygon wallet
          mecha.id, // Using Mecha ID as Token ID for simplicity
          tokenURISimulated
        );

        // 3. Update Mecha in Firestore with minting details & stat boost
        const statBoost = {
          power: (mecha.stats?.power || 0) + 7,
          armor: (mecha.stats?.armor || 0) + 7,
          speed: (mecha.stats?.speed || 0), // No boost for speed
          syncRate: (mecha.stats?.syncRate || 0), // No boost for syncRate
          luck: (mecha.stats?.luck || 0), // No boost for luck
        };

        const updatedMechaDataForFirestore = {
          minted: true,
          stats: statBoost, // Store boosted stats directly
          // statBoost: { power: 7, armor: 7, speed: 0, syncRate: 0, luck: 0 }, // Store the boost amount itself if preferred
          ownerUid: user.uid, // Firebase UID of the owner
          walletAddress: userProfile.walletAddress, // Polygon wallet address of the owner
          tokenId: mecha.id, // Using Mecha ID as Token ID
          tokenURI: tokenURISimulated,
          contractAddress: mintResult.contractAddress,
          transactionHash: mintResult.transactionHash,
          updatedAt: serverTimestamp(),
        };

        const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, mecha.id);
        await updateDoc(mechaDocRef, updatedMechaDataForFirestore);

        const finalUpdatedMechaObject: Mecha = {
          ...mecha,
          ...updatedMechaDataForFirestore,
          updatedAt: new Date() as any, // For client-side state update
        };
        onMintSuccess(finalUpdatedMechaObject);

        // 4. Simulate processing the mint event (as if a Cloud Function did it)
        await processMintEvent({
            tokenId: finalUpdatedMechaObject.tokenId!,
            owner: finalUpdatedMechaObject.walletAddress!,
            tokenURI: finalUpdatedMechaObject.tokenURI!
        });

        toast({
          title: "NFT Minted Successfully! (Simulated)",
          description: `${mecha.name} (Token ID: ${finalUpdatedMechaObject.tokenId}) is now 'on-chain'. Stats boosted! ${NFT_MINT_COST} VSD Lite spent.`,
          action: <CheckCircle className="text-green-500" />,
        });

      } catch (error) {
        console.error("Error during simulated minting process:", error);
        await useAuth().addVsdLite(NFT_MINT_COST); // Refund VSD Lite
        toast({
          variant: "destructive",
          title: "NFT Minting Failed (Simulated)",
          description: `An error occurred: ${(error as Error).message}. ${NFT_MINT_COST} VSD Lite has been refunded.`,
        });
      }
    });
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({ title: `${label} Copied!`, description: `${text} copied to clipboard.` });
    }).catch(err => {
      toast({ variant: "destructive", title: "Copy Failed", description: `Could not copy ${label}.` });
    });
  };


  const canMint = user && userProfile?.walletAddress && !isCommonMecha;

  return (
    <div>
      <h4 className="font-semibold text-lg mb-3 text-foreground">NFT Status & On-Chain Info (Simulated)</h4>
      {mecha.minted ? (
        <div className="space-y-3">
          <div className="flex items-center p-3 rounded-md bg-green-500/10 border border-green-500/30">
            <CheckCircle className="h-6 w-6 text-green-400 mr-3 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-300">Mecha Minted as NFT</p>
              <p className="text-xs text-green-400/80">Owner Wallet: {mecha.walletAddress ? `${mecha.walletAddress.substring(0,6)}...${mecha.walletAddress.substring(mecha.walletAddress.length-4)}` : 'N/A'}</p>
            </div>
          </div>
          {mecha.contractAddress && (
            <div className="text-xs p-2 rounded-md bg-muted/50 border border-border">
              <p className="font-medium text-foreground/90">Contract:</p>
              <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.contractAddress}>
                  {mecha.contractAddress}
                </span>
                <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.contractAddress!, "Contract Address")}>
                  <LinkIcon size={12} />
                </Button>
              </div>
            </div>
          )}
          {mecha.tokenId && (
             <div className="text-xs p-2 rounded-md bg-muted/50 border border-border">
              <p className="font-medium text-foreground/90">Token ID:</p>
              <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.tokenId}>
                  {mecha.tokenId}
                </span>
                 <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.tokenId!, "Token ID")}>
                  <LinkIcon size={12} />
                </Button>
              </div>
            </div>
          )}
           {mecha.tokenURI && (
             <div className="text-xs p-2 rounded-md bg-muted/50 border border-border">
              <p className="font-medium text-foreground/90">Token URI:</p>
              <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.tokenURI}>
                  {mecha.tokenURI}
                </span>
                 <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.tokenURI!, "Token URI")}>
                  <LinkIcon size={12} />
                </Button>
              </div>
            </div>
          )}
          {mecha.transactionHash && (
            <div className="text-xs p-2 rounded-md bg-muted/50 border border-border">
              <p className="font-medium text-foreground/90">Mint TxHash:</p>
               <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.transactionHash}>
                  {mecha.transactionHash}
                </span>
                <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.transactionHash!, "Transaction Hash")}>
                  <LinkIcon size={12} />
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <AlertDialog>
            <TooltipProvider>
               <Tooltip open={!canMint ? undefined : false}>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button
                      className="w-full bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity"
                      disabled={isMinting || !canMint}
                    >
                      {isMinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                      Mint as NFT & Boost Stats
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                {!canMint && (
                  <TooltipContent side="bottom">
                    <p className="flex items-center">
                        <Info size={14} className="mr-1 text-orange-400"/>
                        {!user ? "Sign in to mint." :
                         !userProfile?.walletAddress ? "Link your wallet in Profile to mint." :
                         isCommonMecha ? "Common Mechas cannot be minted." : ""}
                    </p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm NFT Minting (Simulated)</AlertDialogTitle>
                <AlertDialogDescription>
                  Minting {mecha.name} as an NFT will simulate recording its unique traits on the Polygon blockchain, provide a stat boost (+7 Power, +7 Armor), and assign a Token ID and Transaction Hash. This action costs <span className="font-bold text-accent">{NFT_MINT_COST} <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Lite" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency"/>VSD Lite</span>. Are you sure?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleMint} disabled={isMinting} className="bg-primary hover:bg-primary/90">
                  {isMinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Confirm Mint
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          {!canMint && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center">
              <Info size={14} className="mr-1.5 text-orange-400 flex-shrink-0"/>
              {!user ? "Please sign in to enable NFT minting." :
               !userProfile?.walletAddress ? "Link your wallet in your Profile page to enable minting." :
               isCommonMecha ? "Common Mechas are not eligible for NFT minting. Only Rare or higher tier Mechas can be minted." : ""}
            </p>
          )}
        </>
      )}
      {!isCommonMecha && !mecha.minted && canMint && (
        <p className="text-xs text-muted-foreground mt-2">
          Minting provides simulated on-chain ownership, enables future trading (conceptual), and gives a permanent stat increase. {NFT_MINT_COST} VSD Lite required.
        </p>
      )}
    </div>
  );
}

    