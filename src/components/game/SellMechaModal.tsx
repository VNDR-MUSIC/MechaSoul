

"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { DollarSign, Loader2, X, AlertTriangle, ShieldCheck } from 'lucide-react';
import type { Mecha } from '@/lib/types';
import { listMechaForSale } from '@/lib/marketplace-actions';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';

interface SellMechaModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mecha: Mecha;
  onListingUpdate: (isListed: boolean) => void;
}

export function SellMechaModal({ isOpen, onOpenChange, mecha, onListingUpdate }: SellMechaModalProps) {
  const [price, setPrice] = useState<number | string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleListForSale = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to sell a Mecha.' });
      return;
    }
    if (typeof price !== 'number' || price <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Price', description: 'Please enter a valid price greater than zero.' });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const result = await listMechaForSale(mecha.id, user.uid, price);
      if (result.success) {
        toast({
          title: 'Mecha Listed!',
          description: `${mecha.name} is now for sale on the marketplace for ${price} VSD Lite.`,
        });
        onListingUpdate(true);
        onOpenChange(false);
        setPrice('');
      } else {
        throw new Error(result.error || 'An unknown error occurred.');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Listing Failed',
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        onOpenChange(open);
        if(!open) setPrice(''); // Reset price on close
    }}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <DollarSign className="mr-2 h-6 w-6 text-primary" /> List {mecha.name} for Sale
          </DialogTitle>
          <DialogDescription>
            Set a price in VSD Lite to list your Mecha on the public marketplace.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-4">
          {!mecha.minted && (
             <div className="flex items-start gap-3 text-sm text-yellow-300 p-3 bg-yellow-500/10 rounded-md border border-yellow-500/30">
              <AlertTriangle className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-semibold text-yellow-200">Unminted Mecha</p>
                <p>You can list any Mecha, but unminted ones are less likely to sell. Consider minting it first to get a stat boost and higher value.</p>
              </div>
            </div>
          )}
           {mecha.minted && (
             <div className="flex items-start gap-3 text-sm text-green-300 p-3 bg-green-500/10 rounded-md border border-green-500/30">
              <ShieldCheck className="h-5 w-5 mt-0.5" />
              <div>
                <p className="font-semibold text-green-200">Minted NFT</p>
                <p>This Mecha is a premium asset and will be attractive to buyers.</p>
              </div>
            </div>
          )}
          <div>
            <Label htmlFor="price" className="text-base">Sale Price</Label>
            <div className="relative mt-1">
              <Input
                id="price"
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder={`Current Value: ${mecha.marketValue}`}
                className="pl-8 text-lg"
                min="1"
              />
              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                 <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={20} height={20} className="h-5 w-5 rounded-full" data-ai-hint="token currency" />
              </div>
            </div>
             <p className="text-xs text-muted-foreground mt-1">
                The current market value for this Mecha is {mecha.marketValue} VSD Lite.
             </p>
          </div>
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button onClick={handleListForSale} disabled={isSubmitting || !price || Number(price) <= 0}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DollarSign className="mr-2 h-4 w-4" />}
            List for Sale
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
