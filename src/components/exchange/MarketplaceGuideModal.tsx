
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, CheckCircle, Lightbulb, ShoppingCart, BookOpen, LineChart, Library, FileClock, Wallet } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface MarketplaceGuideModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const guideSteps = [
  {
    icon: <Lightbulb className="h-10 w-10 text-primary" />,
    title: "Welcome to the Marketplace!",
    description: "This is where you can buy and sell Mechas, just like a real-world stock or crypto exchange. Let's walk through how it works. This is your first lesson in market dynamics!",
  },
  {
    icon: <BookOpen className="h-10 w-10 text-primary" />,
    title: "The Order Book (Marketplace Listings)",
    description: "This list shows all Mechas currently for sale, ordered by price. This is the 'supply' side of the market. You can click any listing to select it for purchase. The lowest price is at the top.",
  },
  {
    icon: <ShoppingCart className="h-10 w-10 text-primary" />,
    title: "The 'Buy Mecha' Form",
    description: "Once you select a listing, this form will populate with its price. It shows your VSD balance and a 'Buy Now' button. This is how you execute a 'market buy'—purchasing at the current best available price.",
  },
  {
    icon: <LineChart className="h-10 w-10 text-primary" />,
    title: "The Price Chart",
    description: "The chart shows a (simulated) history of the MECHA asset's price over time. In a real market, this helps traders identify trends and make decisions. You can see price movements, highs, lows, and trading volume.",
  },
  {
    icon: <Wallet className="h-10 w-10 text-primary" />,
    title: "Balances",
    description: "This shows your available VSD Lite tokens. You need enough 'quote currency' (VSD) to buy the 'base currency' (MECHA). This is your available capital for trading.",
  },
  {
    icon: <FileClock className="h-10 w-10 text-primary" />,
    title: "Open Orders (Conceptual)",
    description: "In a real exchange, you could place a 'limit order' (e.g., 'buy a Mecha only if the price drops to 100 VSD'). An order that hasn't been filled yet is an 'open order'. This feature is conceptual here but is a key part of trading.",
  },
  {
    icon: <Library className="h-10 w-10 text-primary" />,
    title: "Trade History",
    description: "This log would show all recent completed trades on the exchange. It helps traders gauge market activity and see what prices assets are actually selling for. This is also conceptual for our simulation.",
  },
];

export function MarketplaceGuideModal({ isOpen, onOpenChange }: MarketplaceGuideModalProps) {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < guideSteps.length - 1) {
      setStep(prev => prev + 1);
    }
  };
  
  const handlePrev = () => {
      if (step > 0) {
          setStep(prev => prev - 1);
      }
  }

  const handleClose = () => {
    onOpenChange(false);
    // Reset to first step for next time it's opened
    setTimeout(() => setStep(0), 300);
  }

  const currentStep = guideSteps[step];
  const progressPercent = ((step + 1) / guideSteps.length) * 100;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 text-center">
          <DialogTitle className="font-headline text-3xl">
            Marketplace Training
          </DialogTitle>
          <DialogDescription className="text-md">
            Understanding the Exchange
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 text-center h-52 flex flex-col justify-center items-center">
            <div className="mb-4 bg-primary/10 p-4 rounded-full">
                {currentStep.icon}
            </div>
            <h3 className="font-semibold text-xl text-foreground mb-2">{currentStep.title}</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">{currentStep.description}</p>
        </div>
        
        <div className="px-6">
            <Progress value={progressPercent} className="w-full h-2" />
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t flex justify-between items-center w-full">
             <Button variant="outline" size="sm" onClick={handlePrev} disabled={step === 0}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
            {step === guideSteps.length - 1 ? (
                <Button onClick={handleClose} size="sm">
                    <CheckCircle className="mr-2 h-4 w-4" /> Got It!
                </Button>
            ) : (
                <Button variant="default" size="sm" onClick={handleNext}>
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
