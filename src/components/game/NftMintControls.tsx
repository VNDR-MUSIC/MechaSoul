
"use client";

import type { Mecha, MechaStats } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Loader2, CheckCircle, AlertTriangle, Info, Link as LinkIcon, GanttChartSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';


interface NftMintControlsProps {
  mecha: Mecha;
  onMintSuccess: (updatedMecha: Mecha) => void;
}

export function NftMintControls({ mecha, onMintSuccess }: NftMintControlsProps) {
  const { toast } = useToast();
  const { user, userProfile } = useAuth();
  
  const canMint = user && userProfile?.walletAddress && mecha.userId === user.uid;

  return (
    <div>
      <h4 className="font-semibold text-lg mb-3 text-foreground">On-Chain Integration</h4>
      {mecha.minted ? (
        <div className="space-y-3">
          <div className="flex items-center p-3 rounded-md bg-green-500/10 border border-green-500/30">
            <CheckCircle className="h-6 w-6 text-green-400 mr-3 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-300">Mecha Minted</p>
              <p className="text-xs text-green-400/80">This Mecha is registered as a premium asset.</p>
            </div>
          </div>
        </div>
      ) : (
        <>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="w-full bg-gradient-to-r from-accent to-purple-600 text-white hover:opacity-90 shadow-lg"
                    disabled={true}
                  >
                    <ShieldCheck className="mr-2 h-4 w-4" />
                    Mint as NFT (Coming Soon)
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p className="flex items-center text-xs">
                      <GanttChartSquare size={14} className="mr-1.5 text-primary"/>
                      Check the <Link href="/roadmap" className="font-bold underline hover:text-primary mx-1">Roadmap</Link> for details on real-world asset minting.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <p className="text-xs text-muted-foreground mt-2">
                Minting will provide on-chain ownership, enable full marketplace trading, and give a permanent stat increase.
            </p>
        </>
      )}
    </div>
  );
}
