
"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { QrCode, Camera, X } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { initialMockMechas } from '@/lib/mockData'; // Import to get a valid ID

interface QRScannerModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onScanSuccess: (data: string) => void; 
}

export function QRScannerModal({ isOpen, onOpenChange, onScanSuccess }: QRScannerModalProps) {
  const { toast } = useToast();

  const handleSimulateScan = () => {
    // Simulate scanning an existing Mecha's QR code
    const targetMechaId = initialMockMechas.length > 0 ? initialMockMechas[0].id : `test-mecha-${crypto.randomUUID()}`;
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
            <Camera className="h-24 w-24 text-muted-foreground opacity-50" />
             <Image
                src="https://placehold.co/300x200.png"
                alt="Camera placeholder"
                fill
                style={{objectFit:"cover"}}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className="opacity-20"
                data-ai-hint="camera view"
            />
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
