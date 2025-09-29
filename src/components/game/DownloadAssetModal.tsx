
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Download, Loader2, X, AlertTriangle } from 'lucide-react';
import type { AssetType } from '@/lib/types';
import { processAssetDownload } from '@/lib/actions';
import { useAuth } from '@/contexts/AuthContext';
import Image from 'next/image';
import { ImagePlaceholder } from './ImagePlaceholder';

interface DownloadAssetModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  assetId: string;
  assetName: string;
  assetImageUrl: string | null;
  assetType: AssetType;
}

const DOWNLOAD_ASSET_COST = 1;

export function DownloadAssetModal({ isOpen, onOpenChange, assetId, assetName, assetImageUrl, assetType }: DownloadAssetModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const { user, vsdLiteBalance, spendVsdLite } = useAuth();
  const { toast } = useToast();

  const handleDownloadConfirm = async () => {
    if (!user) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be signed in to download assets.' });
      return;
    }
    if (vsdLiteBalance < DOWNLOAD_ASSET_COST) {
        toast({ variant: 'destructive', title: 'Insufficient Funds', description: `You need ${DOWNLOAD_ASSET_COST} VSD Lite to download.` });
        return;
    }

    setIsProcessing(true);
    try {
        // First, deduct the cost via a server action that also logs the event
        const result = await processAssetDownload({
            userId: user.uid,
            assetId: assetId,
            assetType: assetType,
        });

        if (!result.success) {
            throw new Error(result.error || "An unknown error occurred during transaction.");
        }

        // If the cost was successfully deducted, proceed with the download
        if (assetImageUrl) {
            // Using a fetch request to get the image as a blob, which is more reliable for initiating downloads.
            const response = await fetch(assetImageUrl);
            if (!response.ok) {
                throw new Error('Failed to fetch the image data.');
            }
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const fileExtension = blob.type.split('/')[1] || 'jpg';
            a.download = `${assetName.replace(/\s+/g, '_')}_${assetId}.${fileExtension}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
        } else {
             throw new Error('Image URL is missing for this asset.');
        }

        toast({
            title: 'Download Started',
            description: `${assetName} is being downloaded. ${DOWNLOAD_ASSET_COST} VSD Lite was spent.`,
        });
        onOpenChange(false);
        
    } catch (error) {
      toast({ variant: 'destructive', title: 'Download Failed', description: (error as Error).message });
    } finally {
      setIsProcessing(false);
    }
  };
  
  const shouldUsePlaceholder = !assetImageUrl || assetImageUrl.includes('placehold.co');


  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <Download className="mr-2 h-6 w-6 text-primary" /> Confirm Download
          </DialogTitle>
          <DialogDescription>
            Download a high-resolution image of your {assetType}. This action costs {DOWNLOAD_ASSET_COST} VSD Lite.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-4">
            <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50 border">
                <div className="w-20 h-24 relative rounded-md overflow-hidden border flex-shrink-0">
                    {shouldUsePlaceholder ? (
                        <ImagePlaceholder iconType={assetType === 'Mecha' ? 'mecha' : 'pilot'} className="w-full h-full" />
                    ) : (
                        <Image src={assetImageUrl!} alt={assetName} layout="fill" objectFit="cover" />
                    )}
                </div>
                 <div className="text-sm">
                    <p className="font-semibold text-foreground">{assetName}</p>
                    <p className="text-xs text-muted-foreground">{assetType}</p>
                </div>
            </div>
          <div className="p-3 rounded-md bg-primary/10 text-primary-foreground border border-primary/30 text-sm font-semibold flex justify-between items-center">
            <span>Cost:</span>
            <span>{DOWNLOAD_ASSET_COST} VSD Lite</span>
          </div>
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button onClick={handleDownloadConfirm} disabled={isProcessing}>
            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            Confirm & Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
