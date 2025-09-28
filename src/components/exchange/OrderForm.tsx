
"use client";

import { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AssetBalance, AssetPair, MarketplaceListing } from '@/lib/types';
import Image from 'next/image';
import { Bot, ShoppingCart, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface OrderFormProps {
  assetPair: AssetPair;
  balances: AssetBalance[]; 
  selectedListing: MarketplaceListing | null;
  isSubmitting: boolean;
  onPurchase: () => void;
}

export function OrderForm({ assetPair, balances, selectedListing, isSubmitting, onPurchase }: OrderFormProps) {
  const { user } = useAuth();
  const quoteAssetBalanceInfo = balances.find(b => b.asset === assetPair.quoteAsset);
  const quoteAssetBalance = quoteAssetBalanceInfo?.available || 0;

  return (
    <Card className="bg-card/70 backdrop-blur-md">
      <CardHeader className="p-4">
        <CardTitle className="text-xl font-headline text-primary">Buy Mecha</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {selectedListing ? (
            <div className="space-y-4">
                <div className="p-3 rounded-md bg-muted/50 border border-border">
                    <p className="text-sm font-semibold text-foreground truncate">{selectedListing.mechaName}</p>
                    <p className="text-xs text-muted-foreground">{selectedListing.mechaRarity} {selectedListing.mechaCoreClass}</p>
                </div>
                <div>
                    <Label htmlFor="price" className="text-xs text-muted-foreground">Price</Label>
                    <Input id="price" type="text" value={`${selectedListing.price.toFixed(2)} ${assetPair.quoteAsset}`} disabled className="font-semibold text-lg h-12" />
                </div>
                <div className="text-xs text-muted-foreground mb-3 space-y-1">
                    <div className="flex justify-between">
                        <span>Your Balance:</span>
                        <span className="flex items-center">
                            {quoteAssetBalance.toFixed(2)}
                            <Image src={quoteAssetBalanceInfo?.iconUrl || ''} alt={assetPair.quoteAsset} width={36} height={36} className="ml-1 rounded-full pointer-events-none" data-ai-hint="currency token"/>
                        </span>
                    </div>
                </div>
                <Button onClick={onPurchase} disabled={isSubmitting || !user} className="w-full bg-primary hover:bg-primary/90 text-lg py-6">
                    {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <ShoppingCart className="mr-2"/>}
                    Buy Now
                </Button>
            </div>
        ) : (
            <div className="text-center py-8 text-muted-foreground">
                <Bot className="mx-auto h-12 w-12 mb-4" />
                <p className="font-semibold">Select a Mecha</p>
                <p className="text-sm">Choose a listing from the marketplace to purchase.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}
