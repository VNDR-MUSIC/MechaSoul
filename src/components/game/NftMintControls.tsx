
"use client";

import type { Mecha, MechaStats, MechaMetadata } from '@/lib/types';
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import Image from 'next/image';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { db } from '@/lib/firebase';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { initiateMechaMintingProcess, processMintEvent } from '@/lib/actions';
import { logRevenueEvent } from '@/lib/revenue-actions';

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const NFT_MINT_COST = 2; // VSD Lite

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
        return; 
      }

      try {
        await logRevenueEvent({
            userId: user.uid,
            eventType: 'nft_mint',
            amount: NFT_MINT_COST,
            details: `Mecha: ${mecha.name} (${mecha.id})`,
        });

        // Call the refined server action that simulates the entire minting backend flow
        const mintResult = await initiateMechaMintingProcess(mecha, userProfile.walletAddress!);

        // Apply the stat boost
        const boostedStats: MechaStats = {
          power: (mecha.stats?.power || 0) + (mintResult.statBoost.power || 0),
          armor: (mecha.stats?.armor || 0) + (mintResult.statBoost.armor || 0),
          speed: (mecha.stats?.speed || 0) + (mintResult.statBoost.speed || 0),
          syncRate: (mecha.stats?.syncRate || 0) + (mintResult.statBoost.syncRate || 0),
          luck: (mecha.stats?.luck || 0) + (mintResult.statBoost.luck || 0),
        };
        
        const updatedMechaDataForFirestore = {
          minted: true,
          stats: boostedStats, // Store fully boosted stats
          statBoost: mintResult.statBoost, // Store the applied boost amounts
          walletAddress: userProfile.walletAddress,
          tokenId: mintResult.tokenId,
          tokenURI: mintResult.tokenURI,
          contractAddress: mintResult.contractAddress,
          transactionHash: mintResult.transactionHash,
          updatedAt: serverTimestamp(),
        };

        const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, mecha.id);
        await updateDoc(mechaDocRef, updatedMechaDataForFirestore);

        const finalUpdatedMechaObject: Mecha = {
          ...mecha,
          ...updatedMechaDataForFirestore,
          updatedAt: new Date() as any, 
        };
        onMintSuccess(finalUpdatedMechaObject);

        // Conceptually call the "processMintEvent" simulation
        await processMintEvent({
            tokenId: finalUpdatedMechaObject.tokenId!,
            owner: finalUpdatedMechaObject.walletAddress!,
            tokenURI: finalUpdatedMechaObject.tokenURI!
        });

        toast({
          title: "NFT Minted Successfully! (Simulated)",
          description: `${mecha.name} (Token ID: ${finalUpdatedMechaObject.tokenId}) is now 'on-chain'. Stats boosted! ${NFT_MINT_COST} VSD Lite spent. Tx: ${finalUpdatedMechaObject.transactionHash?.substring(0,10)}...`,
          action: <CheckCircle className="text-green-500" />,
        });

      } catch (error) {
        console.error("Error during simulated minting process:", error);
        // Attempt to refund VSD Lite (best effort for simulation)
        if (user) { // Check if user context is still available for refund
           await useAuth().addVsdLite(NFT_MINT_COST);
        }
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

  const canMint = user && userProfile?.walletAddress && !isCommonMecha && mecha.userId === user.uid;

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
              <p className="font-medium text-foreground/90">Contract Address:</p>
              <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.contractAddress}>
                  {mecha.contractAddress}
                </span>
                 <Tooltip><TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.contractAddress!, "Contract Address")}>
                        <LinkIcon size={12} />
                    </Button>
                </TooltipTrigger><TooltipContent><p>Copy Address</p></TooltipContent></Tooltip>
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
                 <Tooltip><TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.tokenId!, "Token ID")}>
                  <LinkIcon size={12} />
                </Button>
                </TooltipTrigger><TooltipContent><p>Copy Token ID</p></TooltipContent></Tooltip>
              </div>
            </div>
          )}
           {mecha.tokenURI && (
             <div className="text-xs p-2 rounded-md bg-muted/50 border border-border">
              <p className="font-medium text-foreground/90">Token URI (Metadata):</p>
              <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.tokenURI}>
                  {mecha.tokenURI}
                </span>
                 <Tooltip><TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.tokenURI!, "Token URI")}>
                  <LinkIcon size={12} />
                </Button>
                </TooltipTrigger><TooltipContent><p>Copy Token URI</p></TooltipContent></Tooltip>
              </div>
            </div>
          )}
          {mecha.transactionHash && (
            <div className="text-xs p-2 rounded-md bg-muted/50 border border-border">
              <p className="font-medium text-foreground/90">Mint Transaction Hash:</p>
               <div className="flex items-center justify-between">
                <span className="truncate text-muted-foreground font-mono mr-2" title={mecha.transactionHash}>
                  {mecha.transactionHash}
                </span>
                <Tooltip><TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-5 w-5" onClick={() => copyToClipboard(mecha.transactionHash!, "Transaction Hash")}>
                  <LinkIcon size={12} />
                </Button>
                </TooltipTrigger><TooltipContent><p>Copy Transaction Hash</p></TooltipContent></Tooltip>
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
                      className="w-full bg-gradient-to-r from-accent to-purple-600 text-white hover:opacity-90 shadow-lg"
                      disabled={isMinting || !canMint}
                    >
                      {isMinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                      Mint as NFT & Boost Stats
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                {!canMint && (
                  <TooltipContent side="bottom">
                    <p className="flex items-center text-xs">
                        <Info size={14} className="mr-1 text-orange-400"/>
                        {!user ? "Sign in to mint." :
                         mecha.userId !== user.uid ? "You are not the owner of this Mecha." :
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
                  Minting {mecha.name} as an NFT will simulate recording it on the Polygon blockchain, apply a stat boost (e.g., +7 Power, +7 Armor), and assign blockchain identifiers. This action costs <span className="font-bold text-accent">{NFT_MINT_COST} <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Lite" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency"/>VSD Lite</span>. This is a simulation and no real tokens will be transferred on a live blockchain. Are you sure?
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
               mecha.userId !== user.uid ? "You must be the owner to mint this Mecha." :
               !userProfile?.walletAddress ? "Link your wallet in your Profile page to enable minting." :
               isCommonMecha ? "Common Mechas are not eligible for NFT minting. Only Rare or higher tier Mechas can be minted." : ""}
            </p>
          )}
        </>
      )}
      {!isCommonMecha && !mecha.minted && canMint && (
        <p className="text-xs text-muted-foreground mt-2">
          Minting provides simulated on-chain ownership, enables future trading, and gives a permanent stat increase. {NFT_MINT_COST} <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={12} height={12} className="inline-block h-3 w-3 relative -top-px mx-0.5" data-ai-hint="token currency" /> VSD Lite required.
        </p>
      )}
    </div>
  );
}
