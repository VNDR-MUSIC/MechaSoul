
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sparkles, Gamepad2, CandlestickChart, Check, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';

interface OnboardingModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onComplete: (neverShowAgain: boolean) => void;
}

const onboardingSteps = [
  {
    icon: <Sparkles className="h-10 w-10 text-primary" />,
    title: "Forge Your Legend",
    description: "Head to the Forge to create unique Mechas and recruit skilled Pilots. Use Random Generation for a surprise, or Custom Design to bring your specific vision to life with AI.",
  },
  {
    icon: <Gamepad2 className="h-10 w-10 text-primary" />,
    title: "Battle for Glory",
    description: "Take your Mechas to the Battle Hub. Challenge AI Sentinels or other players' Mechas by scanning their QR code or entering their Serial #. Every battle increases your Mecha's Market Value.",
  },
  {
    icon: <CandlestickChart className="h-10 w-10 text-primary" />,
    title: "Master the Marketplace",
    description: "Mint your 'Rare' or higher Mechas as simulated NFTs to give them a stat boost and make them sellable. Buy and sell on the Marketplace to build your collection's value.",
  },
];

export function OnboardingModal({ isOpen, onOpenChange, onComplete }: OnboardingModalProps) {
  const { user } = useAuth();
  const [neverShowAgain, setNeverShowAgain] = useState(false);

  const handleComplete = () => {
    onComplete(neverShowAgain);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 text-center">
          <DialogTitle className="font-headline text-3xl">
            Welcome to the HyperForge, {user?.displayName || 'Pilot'}!
          </DialogTitle>
          <DialogDescription className="text-md">
            Here are the essentials to begin your journey.
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 grid grid-cols-1 gap-6">
          {onboardingSteps.map((step, index) => (
            <div key={index} className="flex items-start gap-4">
              <div className="flex-shrink-0 bg-primary/10 p-3 rounded-full">
                {step.icon}
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-6 text-center text-sm text-muted-foreground">
            <p>You've been granted an initial balance of <span className="font-bold text-accent">50 <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px mx-0.5" data-ai-hint="token currency"/> VSD Lite</span> to start. Use it wisely!</p>
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t flex-col-reverse sm:flex-row sm:justify-between w-full">
            <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                <Checkbox id="never-show-again" checked={neverShowAgain} onCheckedChange={(checked) => setNeverShowAgain(checked as boolean)} />
                <Label htmlFor="never-show-again" className="text-xs text-muted-foreground">Don't show this again</Label>
            </div>
            <Button onClick={handleComplete}>
                <Check className="mr-2 h-4 w-4" /> Got It, Let's Go!
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
