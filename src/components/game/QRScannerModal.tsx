
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, X } from 'lucide-react'; // Camera removed as it's handled by ImagePlaceholder
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid'; // Import uuid to generate unique IDs
import { ImagePlaceholder } from './ImagePlaceholder';

interface QRScannerModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onScanSuccess: (data: string) => void; 
}

export function QRScannerModal({ isOpen, onOpenChange, onScanSuccess }: QRScannerModalProps) {
  const { toast } = useToast();

  const handleSimulateScan = () => {
    // Generate a random but valid-looking mecha ID for the simulation to ensure the QR code is not blank.
    const targetMechaId = `mecha-sim-${uuidv4().slice(0, 8)}`;
    const mockScanData = `MechaProfile::${targetMechaId}`; 
    
    onScanSuccess(mockScanData);
    toast({
      title: "Scan Simulated",
      description: "Mecha data loaded: " + mockScanData,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card text-card-foreground p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="font-headline text-2xl flex items-center">
            <QrCode className="mr-2 h-6 w-6 text-primary" /> Scan Mecha QR Code
          </DialogTitle>
          <DialogDescription>
            Point your camera at a Mecha's QR code to load its profile or initiate a battle.
            (Actual camera functionality not implemented in this demo.)
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6 flex flex-col items-center justify-center space-y-4">
          <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
            <ImagePlaceholder iconType="camera" className="opacity-50 w-full h-full" aspectRatio="aspect-auto" dataAiHint="camera view" />
            <div className="absolute inset-0 border-4 border-dashed border-accent/50 rounded-lg m-4"></div>
          </div>
          <p className="text-sm text-muted-foreground">Simulating QR code scanning...</p>
        </div>

        <DialogFooter className="p-6 bg-background/50 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="mr-2 h-4 w-4" /> Cancel
          </Button>
          <Button onClick={handleSimulateScan} className="bg-primary hover:bg-primary/80">
            <QrCode className="mr-2 h-4 w-4" /> Simulate Scan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
