

"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Handshake, Loader2, X, HelpCircle } from 'lucide-react';
import type { P2PTrade, P2PAsset } from '@/lib/types';
import Image from 'next/image';
import { ImagePlaceholder } from './ImagePlaceholder';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const VSD_ICON_URL = "https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png";

interface P2PTradeConfirmationModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  trade: P2PTrade;
  onConfirm: () => void;
  isProcessing: boolean;
}

const AssetList = ({ title, vsd, mechas }: { title: string, vsd: number, mechas: P2PAsset[] }) => (
    <div>
        <h4 className="font-semibold text-foreground mb-2">{title}</h4>
        <div className="space-y-2 p-3 rounded-md bg-muted/50 border">
            {vsd > 0 && (
                <div className="flex items-center justify-between text-lg font-bold text-primary">
                    <span>{vsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} VSD Lite</span>
                    <Image src={VSD_ICON_URL} alt="VSD" width={24} height={24} className="rounded-full" />
                </div>
            )}
            {mechas.map(mecha => (
                <div key={mecha.id} className="flex items-center gap-2 text-sm">
                    <div className="w-10 h-10 relative rounded-sm overflow-hidden border flex-shrink-0">
                        {mecha.imageUrl ? <Image src={mecha.imageUrl} alt={mecha.name} layout="fill" objectFit="cover" /> : <ImagePlaceholder iconType="mecha" />}
                    </div>
                    <div>
                      <p className="truncate font-medium">{mecha.name}</p>
                      <p className="text-xs text-muted-foreground">{mecha.marketValue.toLocaleString()} VSD</p>
                    </div>
                </div>
            ))}
            {(vsd === 0 || vsd === undefined) && (mechas === undefined || mechas.length === 0) && <p className="text-sm text-muted-foreground text-center py-2">Nothing</p>}
        </div>
    </div>
);


export function P2PTradeConfirmationModal({ isOpen, onOpenChange, trade, onConfirm, isProcessing }: P2PTradeConfirmationModalProps) {
  const { toast } = useToast();
  
  const offeredMechaValue = trade.offeredMechas?.reduce((sum, m) => sum + m.marketValue, 0) || 0;
  const requestedMechaValue = trade.requestedMechas?.reduce((sum, m) => sum + m.marketValue, 0) || 0;
  
  const totalTransactionValue = (trade.offeredVsd || 0) + (trade.requestedVsd || 0) + offeredMechaValue + requestedMechaValue;
  const platformFee = totalTransactionValue * 0.07;
  const netVsdChange = (trade.offeredVsd || 0) - (trade.requestedVsd || 0) - platformFee;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <Handshake className="mr-2 h-6 w-6 text-primary" /> Confirm Trade
          </DialogTitle>
          <DialogDescription>
            Please review the final terms of the trade before confirming. This action is irreversible.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AssetList title="You Receive" vsd={trade.offeredVsd || 0} mechas={trade.offeredMechas || []} />
                <AssetList title="You Give" vsd={trade.requestedVsd || 0} mechas={trade.requestedMechas || []} />
            </div>

            <div className="p-3 rounded-md bg-muted/30 text-sm">
                <div className="flex justify-between items-center">
                    <span className="text-muted-foreground flex items-center">
                        Platform Fee (7%)
                        <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <HelpCircle className="h-4 w-4 ml-1.5 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">A 7% fee is applied to the total value transacted (VSD + Mecha Market Values) to maintain the platform. This fee is paid by the trade acceptor.</p>
                            </TooltipContent>
                        </Tooltip>
                        </TooltipProvider>
                    </span>
                    <span className="font-semibold text-foreground">{platformFee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} VSD Lite</span>
                </div>
                 <div className="flex justify-between items-center mt-1 pt-1 border-t border-border/50">
                    <span className="text-muted-foreground">Your Net VSD Change:</span>
                    <span className={`font-bold ${netVsdChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {netVsdChange >= 0 ? '+' : ''}{netVsdChange.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} VSD Lite
                    </span>
                </div>
            </div>
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button onClick={onConfirm} disabled={isProcessing}>
            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-2 h-4 w-4" />}
            Confirm Trade
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
