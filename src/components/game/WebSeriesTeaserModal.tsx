
"use client";

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Theater, Sparkles, X, ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface WebSeriesTeaserModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onNeverShowAgain: (neverShowAgain: boolean) => void;
}

const videoUrl = "https://adilo.bigcommand.com/fc15064d-6ca6-428c-bbf0-053a4cf2e70a.mp4";

export function WebSeriesTeaserModal({ isOpen, onOpenChange, onNeverShowAgain }: WebSeriesTeaserModalProps) {
  const [neverShowAgain, setNeverShowAgain] = useState(false);

  const handleClose = () => {
    onNeverShowAgain(neverShowAgain);
    onOpenChange(false);
  };
  
  const handleLinkClick = () => {
    onNeverShowAgain(true); // Assume if they click, they don't need to see it again
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            handleClose();
        } else {
            onOpenChange(true);
        }
    }}>
      <DialogContent className="sm:max-w-xl bg-black text-white p-0 border-2 border-accent/50 shadow-2xl shadow-accent/40 overflow-hidden">
        <div className="relative w-full h-48">
            <video
                key={videoUrl} 
                autoPlay
                muted
                loop
                playsInline 
                className="absolute top-0 left-0 w-full h-full object-cover z-0"
                src={videoUrl}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
        </div>
        
        <DialogHeader className="p-6 text-center -mt-16 z-10">
          <DialogTitle className="font-headline text-4xl text-glow-white-extreme flex items-center justify-center gap-3">
            <Sparkles className="h-8 w-8 text-accent animate-pulse" />
            Coming Soon
            <Sparkles className="h-8 w-8 text-accent animate-pulse" />
          </DialogTitle>
          <DialogDescription className="text-xl text-primary font-semibold mt-1">
            MechaSoul Forge: The Animated Series
          </DialogDescription>
        </DialogHeader>
        
        <div className="px-6 pb-6 text-center space-y-6">
            <p className="text-muted-foreground">
                Witness the legends of the HyperForge Tournament come to life. An epic saga of ambition, betrayal, and the bond between pilot and machine.
            </p>
            <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200 w-full sm:w-auto" onClick={handleLinkClick}>
                <Link href="/web-series">
                    <Theater className="mr-2 h-5 w-5" /> Take a Sneak Peek
                </Link>
            </Button>
        </div>

        <DialogFooter className="p-4 bg-black/50 border-t border-accent/20 flex flex-row justify-between items-center w-full">
            <div className="flex items-center space-x-2">
                <Checkbox id="teaser-never-show" checked={neverShowAgain} onCheckedChange={(checked) => setNeverShowAgain(checked as boolean)} className="border-primary data-[state=checked]:bg-primary"/>
                <Label htmlFor="teaser-never-show" className="text-xs text-muted-foreground">Don't show me this again</Label>
            </div>
            <Button variant="ghost" onClick={handleClose}>
                <X className="mr-2 h-4 w-4" /> Close
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
