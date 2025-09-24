
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Gavel, Clock, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function AuctionPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="Auction House"
        subtitle="The premiere destination for acquiring the rarest Mechas and Pilots."
        icon={<Gavel size={36} />}
      />

      <Card className="max-w-4xl mx-auto text-center bg-card/80 backdrop-blur-md shadow-2xl shadow-primary/30 border border-primary/40">
        <CardHeader>
          <Gavel className="mx-auto h-20 w-20 text-primary animate-pulse" />
          <CardTitle className="font-headline text-5xl text-primary mt-4">Coming Soon</CardTitle>
          <CardDescription className="text-xl text-muted-foreground mt-2">
            Prepare for High-Stakes Bidding!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-foreground max-w-2xl mx-auto">
            The MechaSoul Auction House is a planned feature where the most coveted assets in the HyperForge Protocol will be traded. Bid against other players in real-time to win exclusive, custom-forged Mechas, and legendary Pilots.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-semibold text-lg flex items-center gap-2"><Sparkles className="text-accent" /> Exclusive Assets</h4>
                  <p className="text-sm text-muted-foreground mt-1">Acquire one-of-a-kind Mechas forged by the community or even "Founder's Legacy" class items.</p>
              </div>
              <div className="p-4 bg-muted/30 rounded-lg">
                  <h4 className="font-semibold text-lg flex items-center gap-2"><Clock className="text-accent" /> Thrilling Bidding</h4>
                  <p className="text-sm text-muted-foreground mt-1">Experience the adrenaline of last-second bids and strategic plays to outsmart your rivals.</p>
              </div>
          </div>
          <p className="text-sm text-muted-foreground pt-4">
            Check the <Link href="/roadmap" className="underline hover:text-primary">Roadmap</Link> for updates on the Auction House development.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
