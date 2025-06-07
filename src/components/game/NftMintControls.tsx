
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

interface NftMintControlsProps {
  mecha: Mecha;
}

export function NftMintControls({ mecha }: NftMintControlsProps) {
  const [isMinting, startMintTransition] = useTransition();
  const [isMinted, setIsMinted] = useState(mecha.minted || false);
  const { toast } = useToast();

  const isCommonMecha = mecha.rarity === 'Common';

  const handleMint = () => {
    if (isCommonMecha) {
      toast({
        variant: "destructive",
        title: "Minting Not Allowed",
        description: "Common rarity Mechas cannot be minted as NFTs.",
      });
      return;
    }

    startMintTransition(async () => {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const success = Math.random() > 0.2; 

      if (success) {
        setIsMinted(true);
        mecha.minted = true; 
        if (mecha.stats) {
          mecha.stats.power = (mecha.stats.power || 0) + 7;
          mecha.stats.armor = (mecha.stats.armor || 0) + 7;
        }
        
        toast({
          title: "NFT Minted Successfully!",
          description: `${mecha.name} is now on the blockchain. Stats boosted!`,
          action: <CheckCircle className="text-green-500" />,
        });

        const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');
        if (storedForgedMechaRaw) {
          try {
            const storedForgedMecha = JSON.parse(storedForgedMechaRaw) as Mecha;
            if (storedForgedMecha.id === mecha.id) {
              localStorage.setItem('lastForgedMecha', JSON.stringify(mecha));
            }
          } catch (e) {
            console.error("Error updating lastForgedMecha in localStorage after minting:", e);
          }
        }

      } else {
        toast({
          variant: "destructive",
          title: "NFT Minting Failed",
          description: "Could not mint Mecha. Please try again later.",
          action: <AlertTriangle className="text-red-500" />,
        });
      }
    });
  };

  return (
    <div>
      <h4 className="font-semibold text-lg mb-3 text-foreground">NFT Status</h4>
      {isMinted ? (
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
              <Tooltip open={isCommonMecha ? undefined : false}>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <Button 
                      className="w-full bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 transition-opacity"
                      disabled={isMinting || isCommonMecha}
                    >
                      {isMinting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                      Mint as NFT & Boost Stats
                    </Button>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                {isCommonMecha && (
                  <TooltipContent side="bottom">
                    <p className="flex items-center"><Info size={14} className="mr-1 text-orange-400"/> Common Mechas cannot be minted.</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirm NFT Minting</AlertDialogTitle>
                <AlertDialogDescription>
                  Minting {mecha.name} as an NFT will record its unique traits on the blockchain and provide a slight stat boost. This action costs approximately <span className="font-bold text-accent">1.3 <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" />VSD</span> (plus gas fees). Are you sure you want to proceed?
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
          {isCommonMecha && (
            <p className="text-xs text-muted-foreground mt-2 flex items-center">
              <Info size={14} className="mr-1.5 text-orange-400 flex-shrink-0"/> 
              Common Mechas are not eligible for NFT minting. Only Rare or higher tier Mechas can be minted.
            </p>
          )}
        </>
      )}
      {!isCommonMecha && !isMinted && (
        <p className="text-xs text-muted-foreground mt-2">
          Minting provides true ownership, enables trading, and gives a small stat increase. VSD Tokens required.
        </p>
      )}
    </div>
  );
}
