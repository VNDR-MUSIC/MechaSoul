
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Sparkles, Gamepad2, CandlestickChart, Check, X, ArrowRight, ArrowLeft, Trophy, UserCheck, Bot, Users, Handshake, Swords, Coins, Download } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { Progress } from '../ui/progress';
import { cn } from '@/lib/utils';

interface OnboardingModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onComplete: (neverShowAgain: boolean) => void;
}

const onboardingSteps = [
  {
    icon: <Bot className="h-10 w-10 text-primary" />,
    title: "Welcome to the HyperForge Protocol!",
    description: "You're about to enter a world of AI-powered Mecha creation, strategic battles, and a simulated economy. This short guide will show you the ropes.",
  },
  {
    icon: <Coins className="h-10 w-10 text-primary" />,
    title: "Daily Login Bonus!",
    description: "Every day you log in, you automatically receive a bonus of VSD Lite to fuel your journey. Consistent play is the key to building your empire!",
  },
  {
    icon: <Sparkles className="h-10 w-10 text-primary" />,
    title: "Step 1: The Forge",
    description: "Your journey starts at the Forge. Use your initial VSD Lite to create Mechas and recruit Pilots. Choose Random Generation for a surprise, or Custom Design to bring your unique vision to life with AI.",
  },
  {
    icon: <UserCheck className="h-10 w-10 text-primary" />,
    title: "Step 2: Assign a Pilot",
    description: "A Mecha is only as good as its pilot. Go to your Mecha's details page ('My Mechas') to assign a pilot. A good match boosts your Mecha's stats and unlocks its true potential.",
  },
  {
    icon: <Gamepad2 className="h-10 w-10 text-primary" />,
    title: "Step 3: The Battle Hub & Market Value",
    description: "Winning battles increases your Mecha's Market Value. Be careful—losing will decrease its value! This value is key to your rank and for trading.",
  },
  {
    icon: <CandlestickChart className="h-10 w-10 text-primary" />,
    title: "Step 4: The Marketplace",
    description: "To sell a Mecha, it must be 'Rare' or higher and 'Minted'. Minting grants a stat boost and lists it as a premium NFT. List it on the Marketplace or buy powerful units from others.",
  },
  {
    icon: <Handshake className="h-10 w-10 text-primary" />,
    title: "Step 5: Peer-to-Peer Trades",
    description: "See a Mecha you want that isn't for sale? Make a direct offer to the owner! Manage your incoming and outgoing offers on the 'Trades' page.",
  },
  {
    icon: <Download className="h-10 w-10 text-primary" />,
    title: "Step 6: Download Your Assets",
    description: "Want to save an image of your favorite Mecha or Pilot? Hover over its card in your hangar and click the download icon to get a high-quality image for a small VSD Lite fee."
  },
  {
    icon: <Users className="h-10 w-10 text-primary" />,
    title: "Step 7: Public Profiles",
    description: "Visit the Leaderboard and click on any player's name to view their public profile. You can manage which of your own Mechas are public from their details page in your Hangar.",
  },
  {
    icon: <Swords className="h-10 w-10 text-primary" />,
    title: "Step 8: The Arena",
    description: "Head to the 'Arena (Experimental)' page to select two of your Mechas and watch our AI generate a unique cinematic battle between them.",
  },
  {
    icon: <Trophy className="h-10 w-10 text-primary" />,
    title: "Your Goal: Become a Legend",
    description: "Your ultimate goal is to climb the Championship leaderboard by increasing the total Market Value of your Mecha collection. Forge, battle, and trade your way to the top!",
  },
];

export function OnboardingModal({ isOpen, onOpenChange, onComplete }: OnboardingModalProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [neverShowAgain, setNeverShowAgain] = useState(false);

  const handleComplete = () => {
    onComplete(neverShowAgain);
  };

  const handleNext = () => {
    if (step < onboardingSteps.length - 1) {
      setStep(prev => prev + 1);
    }
  };
  
  const handlePrev = () => {
      if (step > 0) {
          setStep(prev => prev - 1);
      }
  }

  const currentStep = onboardingSteps[step];
  const progressPercent = ((step + 1) / onboardingSteps.length) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            handleComplete();
        }
        onOpenChange(open);
    }}>
      <DialogContent className="sm:max-w-xl bg-card text-card-foreground p-0 bg-gradient-to-br from-background via-card to-background">
        <DialogHeader className="p-6 pb-4 text-center">
          <DialogTitle className="font-headline text-3xl">
            Welcome, {user?.displayName || 'Pilot'}!
          </DialogTitle>
          <DialogDescription className="text-md">
            You've been granted <span className="font-bold text-accent">50 VSD Lite</span> to start your journey.
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 text-center h-56 flex flex-col justify-center items-center">
            <div className="mb-4 bg-primary/10 p-4 rounded-full">
                {currentStep.icon}
            </div>
            <h3 className="font-semibold text-xl text-foreground mb-2">{currentStep.title}</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">{currentStep.description}</p>
        </div>
        
        <div className="px-6">
            <Progress value={progressPercent} className="w-full h-2" />
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t grid grid-cols-3 items-center w-full">
            <div className="flex items-center space-x-2 justify-start">
                <Checkbox id="never-show-again" checked={neverShowAgain} onCheckedChange={(checked) => setNeverShowAgain(checked as boolean)} />
                <Label htmlFor="never-show-again" className="text-xs text-muted-foreground">Don't show again</Label>
            </div>
            <div className="flex items-center justify-center gap-2">
                 <Button variant="outline" size="icon" onClick={handlePrev} disabled={step === 0}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                 <Button variant="outline" size="icon" onClick={handleNext} disabled={step === onboardingSteps.length - 1}>
                    <ArrowRight className="h-4 w-4" />
                </Button>
            </div>
             <div className="flex justify-end">
                {step === onboardingSteps.length - 1 ? (
                    <Button onClick={handleComplete}>
                        <Check className="mr-2 h-4 w-4" /> Let's Go!
                    </Button>
                ) : (
                    <Button variant="ghost" onClick={handleComplete}>Skip</Button>
                )}
             </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
