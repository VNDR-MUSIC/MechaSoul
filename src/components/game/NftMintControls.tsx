
"use client";

import type { Mecha } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Loader2, CheckCircle, AlertTriangle, Info } from 'lucide-react';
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
import { useAuth } from '@/contexts/AuthContext'; // Import useAuth

const MECHA_COLLECTION_NAME = 'mechasoulv1p_db_mechas';
const NFT_MINT_COST = 2; // VSD Lite

interface NftMintControlsProps {
  mecha: Mecha;
  onMintSuccess: (updatedMecha: Mecha) => void;
}

export function NftMintControls({ mecha, onMintSuccess }: NftMintControlsProps) {
  const [isMinting, startMintTransition] = useTransition();
  const { toast } = useToast();
  const { user, vsdLiteBalance, spendVsdLite } = useAuth(); // Get VSD Lite balance and spend function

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
        // spendVsdLite already shows a toast for insufficient funds or error
        return;
      }

      // Simulate minting delay - in a real app, this would be blockchain interaction
      await new Promise(resolve => setTimeout(resolve, 2000));
      const success = Math.random() > 0.2; // Simulate 80% success rate

      if (success) {
        const updatedStats = {
          ...(mecha.stats || { power: 50, armor: 50, speed: 50, syncRate: 50, luck: 50 }),
          power: (mecha.stats?.power || 0) + 7,
          armor: (mecha.stats?.armor || 0) + 7,
        };
        
        const updatedMechaData = {
          minted: true,
          stats: updatedStats,
          updatedAt: serverTimestamp(),
          owner: user.uid, // Assign current user as owner
        };

        try {
          const mechaDocRef = doc(db, MECHA_COLLECTION_NAME, mecha.id);
          await updateDoc(mechaDocRef, updatedMechaData);
          
          const finalUpdatedMechaObject: Mecha = {
            ...mecha,
            ...updatedMechaData,
            updatedAt: new Date() as any, // For immediate client update
          };
          onMintSuccess(finalUpdatedMechaObject);
          
          toast({
            title: "NFT Minted Successfully!",
            description: `${mecha.name} is now on the blockchain (simulated). Stats boosted! ${NFT_MINT_COST} VSD Lite spent.`,
            action: <CheckCircle className="text-green-500" />,
          });
        } catch (firestoreError) {
            console.error("Error updating Firestore after mint:", firestoreError);
            // Ideally, refund VSD Lite here if Firestore update fails after simulated mint
            // For now, we'll just notify the user.
            await useAuth().addVsdLite(NFT_MINT_COST); // Attempt to refund, AuthContext handles toasts
            toast({
              variant: "destructive",
              title: "NFT Minting Partially Failed",
              description: `Minting simulated but failed to save to cloud. ${NFT_MINT_COST} VSD Lite has been refunded. Please try again.`,
            });
        }
      } else {
        // Refund VSD Lite if simulated minting fails before Firestore attempt
        await useAuth().addVsdLite(NFT_MINT_COST);
        toast({
          variant: "destructive",
          title: "NFT Minting Failed",
          description: `Could not mint Mecha. ${NFT_MINT_COST} VSD Lite has been refunded. Please try again later.`,
          action: <AlertTriangle className="text-red-500" />,
        });
      }
    });
  };

  return (
    <div>
      <h4 className="font-semibold text-lg mb-3 text-foreground">NFT Status</h4>
      {mecha.minted ? (
        <div className="flex items-center p-3 rounded-md bg-green-500/10 border border-green-500/30">
          <CheckCircle className="h-6 w-6 text-green-400 mr-3" />
          <div>
            <p className="font-medium text-green-300">Mecha Minted as NFT</p>
            <p className="text-xs text-green-400/80">Owner: {mecha.owner || 'Your Wallet (0x...abc)'}</p>
          </div>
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
                <AlertDialogTitle>Confirm NFT Minting</AlertDialogTitle>
                <AlertDialogDescription>
                  Minting {mecha.name} as an NFT will record its unique traits on the blockchain (simulated) and provide a slight stat boost. This action costs <span className="font-bold text-accent">{NFT_MINT_COST} <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Lite" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency"/>VSD Lite</span>. Are you sure you want to proceed?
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
          Minting provides true ownership (simulated), enables trading (conceptual), and gives a small stat increase. {NFT_MINT_COST} VSD Lite required.
        </p>
      )}
    </div>
  );
}
