
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Handshake, Loader2, X } from 'lucide-react';
import type { Mecha } from '@/lib/types';
import { createP2PTradeOffer } from '@/lib/p2p-trade-actions';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Textarea } from '../ui/textarea';

interface P2PTradeOfferModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  mecha: Mecha;
}

const NOTE_MAX_LENGTH = 150;

export function P2PTradeOfferModal({ isOpen, onOpenChange, mecha }: P2PTradeOfferModalProps) {
  const [offerAmount, setOfferAmount] = useState<number | string>('');
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user, vsdLiteBalance } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleMakeOffer = async () => {
    if (!user || !mecha.userId) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in and the mecha must have an owner.' });
      return;
    }
    const amount = Number(offerAmount);
    if (!amount || amount <= 0) {
      toast({ variant: 'destructive', title: 'Invalid Offer', description: 'Please enter a valid offer amount greater than zero.' });
      return;
    }
     if (vsdLiteBalance < amount) {
      toast({ variant: 'destructive', title: 'Insufficient Funds', description: `Your balance of ${vsdLiteBalance.toLocaleString()} VSD Lite is not enough for this offer.` });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await createP2PTradeOffer(user.uid, mecha.id, amount, [], 0, [mecha.id], note);
      if (result.success) {
        toast({
          title: 'Offer Sent!',
          description: `Your offer of ${amount} VSD Lite for ${mecha.name} has been sent to the owner.`,
        });
        onOpenChange(false);
        setOfferAmount('');
        setNote('');
        router.push('/trades');
      } else {
        throw new Error(result.error || 'An unknown error occurred.');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Offer Failed',
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        onOpenChange(open);
        if(!open) {
            setOfferAmount('');
            setNote('');
        }
    }}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <Handshake className="mr-2 h-6 w-6 text-primary" /> Make an Offer
          </DialogTitle>
          <DialogDescription>
            Propose a P2P trade for <span className="font-semibold text-foreground">{mecha.name}</span>. The owner will be notified of your offer.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-4">
          <div>
            <Label htmlFor="offer" className="text-base">Your Offer Amount</Label>
            <div className="relative mt-1">
              <Input
                id="offer"
                type="number"
                value={offerAmount}
                onChange={(e) => setOfferAmount(Number(e.target.value))}
                placeholder={`Current Value: ${mecha.marketValue}`}
                className="pl-8 text-lg"
                min="1"
              />
              <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                 <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={20} height={20} className="h-5 w-5 rounded-full" data-ai-hint="token currency"/>
              </div>
            </div>
             <p className="text-xs text-muted-foreground mt-1">
                Your balance: {vsdLiteBalance.toLocaleString()} VSD Lite.
             </p>
          </div>
           <div>
            <Label htmlFor="tradeNote">Add a Note (Optional)</Label>
            <Textarea 
                id="tradeNote"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., 'Huge fan of this design! Let me know if you'd consider this offer.'"
                maxLength={NOTE_MAX_LENGTH}
                className="mt-1"
            />
            <p className="text-xs text-muted-foreground text-right mt-1">{note.length}/{NOTE_MAX_LENGTH}</p>
        </div>
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button onClick={handleMakeOffer} disabled={isSubmitting || !offerAmount || Number(offerAmount) <= 0}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Handshake className="mr-2 h-4 w-4" />}
            Submit Offer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
