
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImageIcon } from 'lucide-react';
import Image from 'next/image';

export function PriceChartPlaceholder() {
  return (
    <Card className="h-[400px] bg-card/70 backdrop-blur-md flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground/90">Price Chart</CardTitle>
      </CardHeader>
      <CardContent className="flex-grow flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <Image 
            src="https://placehold.co/600x300.png" 
            alt="Price chart placeholder" 
            width={600} 
            height={300} 
            className="opacity-50 rounded-md"
            data-ai-hint="candlestick chart"
            />
          <p className="mt-2">Price chart will be displayed here.</p>
        </div>
      </CardContent>
    </Card>
  );
}
