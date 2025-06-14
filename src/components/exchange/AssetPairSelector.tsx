
"use client";

import type { AssetPair } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Package } from 'lucide-react'; // Package for generic token
import Image from 'next/image';
import { ImagePlaceholder } from '../game/ImagePlaceholder';

interface AssetPairSelectorProps {
  assetPairs: AssetPair[];
  selectedPair: AssetPair;
  onPairChange: (symbol: string) => void;
}

export function AssetPairSelector({ assetPairs, selectedPair, onPairChange }: AssetPairSelectorProps) {
  const priceChangeColor = selectedPair.priceChangePercent && selectedPair.priceChangePercent >= 0 ? 'text-green-500' : 'text-red-500';
  const PriceChangeIcon = selectedPair.priceChangePercent && selectedPair.priceChangePercent >= 0 ? TrendingUp : TrendingDown;

  const baseAssetIconSrc = selectedPair.baseAssetIconUrl;
  const shouldUseBasePlaceholder = !baseAssetIconSrc || baseAssetIconSrc.includes('placehold.co');

  return (
    <Card className="bg-card/70 backdrop-blur-md">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center bg-muted/20">
              {shouldUseBasePlaceholder ? (
                <ImagePlaceholder iconType={Package} className="w-full h-full" aspectRatio="aspect-square" dataAiHint={selectedPair.baseAssetAiHint || "token symbol"} />
              ) : (
                <Image 
                  src={baseAssetIconSrc!} 
                  alt={selectedPair.baseAsset} 
                  width={32} 
                  height={32} 
                  className="object-cover"
                  data-ai-hint={selectedPair.baseAssetAiHint || "token symbol"}
                />
              )}
            </div>
            <Select value={selectedPair.symbol} onValueChange={onPairChange}>
              <SelectTrigger className="w-[150px] text-lg font-bold border-none shadow-none focus:ring-0 !bg-transparent p-0 h-auto">
                <SelectValue placeholder="Select Pair" />
              </SelectTrigger>
              <SelectContent>
                {assetPairs.map(pair => (
                  <SelectItem key={pair.symbol} value={pair.symbol}>
                    {pair.symbol}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
           <div className="text-right">
            <p className={`text-xl font-semibold ${priceChangeColor}`}>
              {selectedPair.lastPrice?.toFixed(2) || 'N/A'}
            </p>
            <p className="text-xs text-muted-foreground">{selectedPair.quoteAsset} Equivalent</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-muted-foreground">
          <div>
            <p className="font-medium text-foreground/80">24h Change</p>
            <p className={`${priceChangeColor} flex items-center`}>
              <PriceChangeIcon size={14} className="mr-1" /> {selectedPair.priceChangePercent?.toFixed(2) || '0.00'}%
            </p>
          </div>
          <div>
            <p className="font-medium text-foreground/80">24h High</p>
            <p>{selectedPair.high24h?.toFixed(2) || 'N/A'}</p>
          </div>
          <div>
            <p className="font-medium text-foreground/80">24h Low</p>
            <p>{selectedPair.low24h?.toFixed(2) || 'N/A'}</p>
          </div>
          <div>
            <p className="font-medium text-foreground/80">24h Volume ({selectedPair.baseAsset})</p>
            <p>{selectedPair.volume24hBase?.toLocaleString() || 'N/A'}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
