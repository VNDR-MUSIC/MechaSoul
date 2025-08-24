
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Coins, X, Loader2, ShoppingCart, Gem } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface VsdLitePurchaseModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const vsdLitePacks = [
  { amount: 100, price: "$0.99", bestValue: false },
  { amount: 550, price: "$4.99", bestValue: true, bonus: "10% More" },
  { amount: 1200, price: "$9.99", bestValue: false, bonus: "20% More" },
];

export function VsdLitePurchaseModal({ isOpen, onOpenChange }: VsdLitePurchaseModalProps) {
  const { addVsdLite, vsdLiteBalance } = useAuth();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedPackAmount, setSelectedPackAmount] = useState<number | null>(null);

  const handlePurchase = async (amount: number) => {
    setSelectedPackAmount(amount);
    setIsProcessing(true);
    // Simulate network delay for purchase
    await new Promise(resolve => setTimeout(resolve, 1500));
    try {
      await addVsdLite(amount);
      onOpenChange(false);
    } catch (error) {
      console.error("Error adding VSD Lite:", error);
      toast({
        variant: "destructive",
        title: "Purchase Failed",
        description: "Could not add VSD Lite to your account. Please try again.",
      });
    } finally {
      setIsProcessing(false);
      setSelectedPackAmount(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <Coins className="mr-2 h-6 w-6 text-primary" /> Get VSD Lite
          </DialogTitle>
          <DialogDescription>
            Add VSD Lite to your account to forge Mechas, recruit Pilots, and more. This is a simulated purchase.
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 flex flex-col items-center justify-center space-y-4">
          <div className="text-center w-full">
            <p className="text-lg text-muted-foreground">Current Balance</p>
            <p className="font-semibold text-2xl text-primary mt-1 flex items-center justify-center">
                <Image 
                    src="https://indiemedia.llc/vsdlogo.jpg" 
                    alt="VSD Lite" 
                    width={24} 
                    height={24} 
                    className="mr-2 rounded-full"
                    data-ai-hint="token currency"
                />
                {vsdLiteBalance.toLocaleString()}
            </p>
          </div>
          
          <div className="w-full space-y-3">
            {vsdLitePacks.map((pack) => (
              <Card 
                key={pack.amount} 
                className={cn(
                    "w-full bg-muted/30 p-4 rounded-lg border border-primary/20 transition-all hover:border-primary/50 relative overflow-hidden",
                    pack.bestValue && "border-accent/70 ring-2 ring-accent/50"
                )}
              >
                 {pack.bestValue && (
                  <div className="absolute top-0 right-0 bg-accent text-accent-foreground text-xs font-bold px-3 py-1 rounded-bl-lg">
                    <Gem size={12} className="inline-block mr-1" /> Best Value
                  </div>
                )}
                <div className="flex items-center justify-between">
                    <div className="flex items-center">
                        <Image 
                            src="https://indiemedia.llc/vsdlogo.jpg" 
                            alt="VSD Lite pack" 
                            width={40} 
                            height={40} 
                            className="mr-3 rounded-md"
                            data-ai-hint="token pack"
                        />
                        <div>
                            <p className="font-semibold text-lg text-foreground">{pack.amount.toLocaleString()} VSD Lite</p>
                            {pack.bonus && <p className="text-xs text-green-400 font-medium">{pack.bonus} Bonus!</p>}
                        </div>
                    </div>
                    <Button 
                        onClick={() => handlePurchase(pack.amount)} 
                        disabled={isProcessing} 
                        className="bg-primary hover:bg-primary/90 text-primary-foreground min-w-[120px]"
                    >
                        {isProcessing && selectedPackAmount === pack.amount ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                           `${pack.price} (Sim.)`
                        )}
                    </Button>
                </div>
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted-foreground text-center px-4 pt-2">
            Note: Transactions are simulated for demonstration purposes. No real payment is processed.
          </p>
        </div>

        <DialogFooter className="p-4 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing} className="w-full">
            <X className="mr-2 h-4 w-4" /> Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
