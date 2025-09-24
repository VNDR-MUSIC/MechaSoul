
"use client";

import { useState, useTransition } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Gift, Loader2, Dices, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { MechaCard } from './MechaCard';
import type { Mecha } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel';
import useEmblaCarousel, { type EmblaCarouselType } from 'embla-carousel-react';
import { claimDailyBounty } from '@/lib/actions';


interface DailyBountyModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const DICE_FACES = 6;

export function DailyBountyModal({ isOpen, onOpenChange }: DailyBountyModalProps) {
  const { user, vsdLiteBalance, spendVsdLite, gameConfig, fetchUserProfile } = useAuth();
  const { toast } = useToast();
  const [isClaiming, startClaimingTransition] = useTransition();
  const [lastResult, setLastResult] = useState<{ type: 'vsd' | 'mecha', value: number | Mecha } | null>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const bountyCost = gameConfig?.bountyCost || 10;
  const isBountyEnabled = gameConfig?.isBountyEnabled;
  const lastClaimDate = gameConfig?.lastBountyClaim;

  const canClaim = () => {
    if (!lastClaimDate) return true;
    const lastDate = new Date(lastClaimDate);
    const now = new Date();
    // Allow if it's a different day
    return now.getFullYear() > lastDate.getFullYear() || 
           now.getMonth() > lastDate.getMonth() || 
           now.getDate() > lastDate.getDate();
  };

  const handleClaimBounty = async () => {
    if (!user || !isBountyEnabled) return;

    if (!canClaim()) {
        toast({ variant: 'destructive', title: "Bounty Already Claimed", description: "You can claim one bounty per day. Please try again tomorrow." });
        return;
    }
    
    if (vsdLiteBalance < bountyCost) {
        toast({ variant: 'destructive', title: "Insufficient Funds", description: `You need ${bountyCost} VSD Lite to hunt for a bounty.` });
        return;
    }

    startClaimingTransition(async () => {
      setLastResult(null);
      // Spin the carousel for effect
      const spinDuration = 3000;
      const interval = 100;
      let elapsed = 0;
      const spinInterval = setInterval(() => {
          emblaApi?.scrollNext();
          elapsed += interval;
          if (elapsed >= spinDuration) {
              clearInterval(spinInterval);
          }
      }, interval);

      await new Promise(resolve => setTimeout(resolve, spinDuration));

      try {
        const result = await claimDailyBounty(user.uid, bountyCost);
        if (result.success) {
            setLastResult(result.result);
            if (result.result.type === 'vsd') {
                toast({ title: "You Won VSD Lite!", description: `You found a stash of ${result.result.value} VSD Lite!` });
            } else {
                 toast({ title: "Jackpot! You Won a Mecha!", description: `A new Mecha, "${(result.result.value as Mecha).name}", has been added to your hangar!` });
            }
            // Refetch user profile to update VSD balance if they won VSD
            if (result.result.type === 'vsd') {
                fetchUserProfile(user);
            }
        } else {
            throw new Error(result.error || 'An unknown error occurred.');
        }
      } catch (error: any) {
        toast({ variant: 'destructive', title: 'Bounty Hunt Failed', description: error.message });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <Gift className="mr-2 h-6 w-6 text-primary" /> Daily Bounty Hunt
          </DialogTitle>
          <DialogDescription>
            Spend {bountyCost} VSD Lite for a chance to win a valuable prize once per day.
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 space-y-6">
            <div className="w-full h-48 flex items-center justify-center">
                {lastResult ? (
                    <div className="flex flex-col items-center gap-4 animate-fadeIn">
                        {lastResult.type === 'vsd' && (
                             <div className="text-center">
                                <p className="text-lg font-semibold text-primary">You won VSD Lite!</p>
                                <p className="text-4xl font-bold text-foreground">{lastResult.value.toLocaleString()}</p>
                             </div>
                        )}
                        {lastResult.type === 'mecha' && (
                             <div className="w-52">
                                <MechaCard mecha={lastResult.value as Mecha} />
                            </div>
                        )}
                    </div>
                ) : (
                    <Carousel setApi={emblaApi} className="w-full max-w-xs">
                        <CarouselContent>
                            {Array.from({ length: DICE_FACES }).map((_, index) => (
                            <CarouselItem key={index}>
                                <div className="p-1">
                                    <div className="flex aspect-square items-center justify-center p-6">
                                        <Dices size={80} className="text-primary/50" />
                                    </div>
                                </div>
                            </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>
                )}
            </div>

            <Button onClick={handleClaimBounty} className="w-full" disabled={isClaiming || !isBountyEnabled || !canClaim()}>
                {isClaiming ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Dices className="mr-2 h-4 w-4" />
                )}
                {isClaiming ? 'Hunting...' : `Hunt for ${bountyCost} VSD Lite`}
            </Button>

            {!canClaim() && isBountyEnabled && (
                <p className="text-xs text-center text-yellow-400">You've already claimed your bounty for today. Come back tomorrow!</p>
            )}

            {!isBountyEnabled && (
                 <p className="text-xs text-center text-muted-foreground">The Daily Bounty is currently disabled by administrators.</p>
            )}
        </div>

        <DialogFooter className="p-4 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full">
            <X className="mr-2 h-4 w-4" /> Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
