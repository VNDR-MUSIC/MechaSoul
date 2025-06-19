
"use client";

import type { Mecha } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Loader2, CheckCircle, AlertTriangle, Info, Link as LinkIcon } from 'lucide-react'; // Added LinkIcon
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
import { v4 as uuidv4 } from 'uuid'; // For generating unique-ish IDs

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const NFT_MINT_COST = 2; // VSD Lite
const SIMULATED_CONTRACT_ADDRESS = "0xMSF001...SimulatedMechaNFT"; // Placeholder

interface NftMintControlsProps {
  mecha: Mecha;
  onMintSuccess: (updatedMecha: Mecha) => void;
}

export function NftMintControls({ mecha, onMintSuccess }: NftMintControlsProps) {
  const [isMinting, startMintTransition] = useTransition();
  const { toast } = useToast();
  const { user, vsdLiteBalance, spendVsdLite } = useAuth();

  const isCommonMecha = mecha.rarity === 'Common';

  const handleMint = () => {
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please sign in to mint an NFT." });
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

      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate minting delay
      const success = Math.random() > 0.1; // Simulate 90% success rate

      if (success) {
        const updatedStats = {
          ...(mecha.stats || { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 }),
          power: (mecha.stats?.power || 0) + 7,
          armor: (mecha.stats?.armor || 0) + 7,
        };
        
        // Generate simulated on-chain data
        const tokenId = `MS-${mecha.id.slice(-6)}-${Math.floor(Math.random() * 10000)}`;
        const transactionHash = `0x${uuidv4().replace(/-/g, '')}`;

        const updatedMechaData = {
          minted: true,
          stats: updatedStats,
          owner: user.uid, 
          tokenId: tokenId,
          contractAddress: SIMULATED_CONTRACT_ADDRESS,
          transactionHash: transactionHash,
          updatedAt: serverTimestamp(),
        };

        try {
          const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, mecha.id);
          await updateDoc(mechaDocRef, updatedMechaData);
          
          const finalUpdatedMechaObject: Mecha = {
            ...mecha,
            ...updatedMechaData,
            updatedAt: new Date() as any, 
          };
          onMintSuccess(finalUpdatedMechaObject);
          
          toast({
            title: "NFT Minted Successfully! (Simulated)",
            description: `${mecha.name} (Token ID: ${tokenId}) is now 'on-chain'. Stats boosted! ${NFT_MINT_COST} VSD Lite spent.`,
            action: <CheckCircle className="text-green-500" />,
          });
        } catch (firestoreError) {
            console.error("Error updating Firestore after mint:", firestoreError);
            await useAuth().addVsdLite(NFT_MINT_COST); 
            toast({
              variant: "destructive",
              title: "NFT Minting Partially Failed",
              description: `Minting simulated but failed to save to cloud. ${NFT_MINT_COST} VSD Lite has been refunded. Please try again.`,
            });
        }
      } else {
        await useAuth().addVsdLite(NFT_MINT_COST);
        toast({
          variant: "destructive",
          title: "NFT Minting Failed (Simulated)",
          description: `Could not mint Mecha. ${NFT_MINT_COST} VSD Lite has been refunded. Please try again later.`,
          action: <AlertTriangle className="text-red-500" />,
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

  return (
    <div>
      <h4 className="font-semibold text-lg mb-3 text-foreground">NFT Status & On-Chain Info (Simulated)</h4>
      {mecha.minted ? (
        <div className="space-y-3">
          <div className="flex items-center p-3 rounded-md bg-green-500/10 border border-green-500/30">
            <CheckCircle className="h-6 w-6 text-green-400 mr-3 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-300">Mecha Minted as NFT</p>
              <p className="text-xs text-green-400/80">Owner UID: {mecha.owner || 'N/A'}</p>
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
              <Tooltip open={isCommonMecha || !user ? undefined : false}>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity"
                      disabled={isMinting || isCommonMecha || !user}
                    >
                      {isMinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                      Mint as NFT & Boost Stats
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                {(isCommonMecha || !user) && (
                  <TooltipContent side="bottom">
                    <p className="flex items-center">
                        <Info size={14} className="mr-1 text-orange-400"/> 
                        {!user ? "Sign in to mint." : "Common Mechas cannot be minted."}
                    </p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm NFT Minting (Simulated)</AlertDialogTitle>
                <AlertDialogDescription>
                  Minting {mecha.name} as an NFT will record its unique traits 'on-chain' (simulated), provide a slight stat boost (+7 Power, +7 Armor), and assign a simulated Token ID and Transaction Hash. This action costs <span className="font-bold text-accent">{NFT_MINT_COST} <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Lite" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency"/>VSD Lite</span>. Are you sure?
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
          {(!user || isCommonMecha) && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center">
              <Info size={14} className="mr-1.5 text-orange-400 flex-shrink-0"/> 
              {!user ? "Please sign in to enable NFT minting." : 
              isCommonMecha ? "Common Mechas are not eligible for NFT minting. Only Rare or higher tier Mechas can be minted." : ""}
            </p>
          )}
        </>
      )}
      {!isCommonMecha && !mecha.minted && user && (
        <p className="text-xs text-muted-foreground mt-2">
          Minting provides simulated on-chain ownership, enables future trading (conceptual), and gives a permanent stat increase. {NFT_MINT_COST} VSD Lite required.
        </p>
      )}
    </div>
  );
}
