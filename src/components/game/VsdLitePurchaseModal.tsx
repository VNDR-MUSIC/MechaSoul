"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Coins, X, Loader2, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { Card } from '@/components/ui/card';

interface VsdLitePurchaseModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const PURCHASE_AMOUNT = 100; // Amount of VSD Lite to "purchase"

export function VsdLitePurchaseModal({ isOpen, onOpenChange }: VsdLitePurchaseModalProps) {
  const { addVsdLite, vsdLiteBalance } = useAuth();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePurchase = async () => {
    setIsProcessing(true);
    // Simulate network delay for purchase
    await new Promise(resolve => setTimeout(resolve, 1500));
    try {
      await addVsdLite(PURCHASE_AMOUNT);
      toast({
        title: "VSD Lite Added!",
        description: `${PURCHASE_AMOUNT} VSD Lite has been credited to your account. Your new balance is ${vsdLiteBalance + PURCHASE_AMOUNT}.`,
      });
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
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <Coins className="mr-2 h-6 w-6 text-primary" /> Get VSD Lite
          </DialogTitle>
          <DialogDescription>
            Add VSD Lite to your account to forge Mechas, recruit Pilots, and more. This is a simulated purchase.
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 flex flex-col items-center justify-center space-y-6">
          <div className="text-center">
            <p className="text-lg text-muted-foreground">Current Balance: 
                <span className="font-semibold text-primary ml-1.5 flex items-center justify-center">
                     <Image 
                        src="https://indiemedia.llc/vsdlogo.jpg" 
                        alt="VSD Lite" 
                        width={20} 
                        height={20} 
                        className="mr-1 rounded-full"
                        data-ai-hint="token currency"
                    />
                    {vsdLiteBalance.toLocaleString()}
                </span>
            </p>
          </div>
          
          <Card className="w-full bg-muted/30 p-4 rounded-lg border border-primary/20">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <Image 
                        src="https://indiemedia.llc/vsdlogo.jpg" 
                        alt="VSD Lite pack" 
                        width={48} 
                        height={48} 
                        className="mr-3 rounded-md"
                        data-ai-hint="token pack"
                    />
                    <div>
                        <p className="font-semibold text-lg text-foreground">VSD Lite Pack</p>
                        <p className="text-sm text-primary font-bold">{PURCHASE_AMOUNT.toLocaleString()} Credits</p>
                    </div>
                </div>
                <Button 
                    onClick={handlePurchase} 
                    disabled={isProcessing} 
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    size="lg"
                >
                    {isProcessing ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <ShoppingCart className="mr-2 h-5 w-5" />}
                    Get {PURCHASE_AMOUNT}
                </Button>
            </div>
          </Card>
          <p className="text-xs text-muted-foreground text-center px-4">
            Note: This is a simulated transaction for demonstration purposes. No real payment is processed.
          </p>
        </div>

        <DialogFooter className="p-4 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>
            <X className="mr-2 h-4 w-4" /> Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
