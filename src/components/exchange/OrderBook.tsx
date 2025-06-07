
"use client";

import type { OrderBookEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';

interface OrderBookProps {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  assetPairSymbol: string; // e.g. "MECHA/VSD"
}

// Function to calculate cumulative totals for display
const calculateCumulative = (orders: OrderBookEntry[]): OrderBookEntry[] => {
  let cumulativeSize = 0;
  return orders.map(order => {
    cumulativeSize += order.size;
    return { ...order, total: cumulativeSize };
  });
};


export function OrderBook({ bids, asks, assetPairSymbol }: OrderBookProps) {
  const [baseAsset, quoteAsset] = assetPairSymbol.split('/');
  const cumulativeBids = calculateCumulative([...bids].sort((a,b) => b.price - a.price)); // Ensure bids are descending by price
  const cumulativeAsks = calculateCumulative([...asks].sort((a,b) => a.price - b.price)); // Ensure asks are ascending by price

  const maxCumulative = Math.max(
    cumulativeBids[cumulativeBids.length - 1]?.total || 0,
    cumulativeAsks[cumulativeAsks.length - 1]?.total || 0
  );
  
  const OrderRow = ({ price, size, total, type }: OrderBookEntry & {type: 'bid' | 'ask'}) => {
    const percentage = total && maxCumulative > 0 ? (total / maxCumulative) * 100 : 0;
    const barColor = type === 'bid' ? 'bg-green-500/30' : 'bg-red-500/30';
    const textColor = type === 'bid' ? 'text-green-400' : 'text-red-400';

    return (
      <TableRow className="text-xs hover:bg-muted/10 relative h-6">
        <TableCell className={`p-1 font-medium ${textColor}`}>{price.toFixed(2)}</TableCell>
        <TableCell className="p-1 text-right text-foreground/80">{size.toFixed(4)}</TableCell>
        <TableCell className="p-1 text-right text-foreground/80 hidden sm:table-cell">{total?.toFixed(4)}</TableCell>
        <div
          className={`absolute top-0 bottom-0 ${type === 'bid' ? 'right-0' : 'left-0'} h-full ${barColor} opacity-50`}
          style={{ width: `${percentage}%` }}
        />
      </TableRow>
    );
  };


  return (
    <Card className="bg-card/70 backdrop-blur-md h-full flex flex-col">
      <CardHeader className="p-3">
        <CardTitle className="text-base font-semibold text-foreground/90">Order Book</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-grow overflow-hidden">
        <div className="grid grid-cols-1 h-full">
          {/* Asks */}
          <div className="flex flex-col h-1/2">
            <Table className="text-xs">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground">Price ({quoteAsset})</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Size ({baseAsset})</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right hidden sm:table-cell">Total</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
            <ScrollArea className="flex-grow">
              <Table>
                <TableBody>
                  {cumulativeAsks.slice(0,15).reverse().map((ask, index) => ( // Show top 15 asks, reversed for typical display
                     <OrderRow key={`ask-${index}-${ask.price}`} {...ask} type="ask"/>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>

          {/* Current Price Indicator (Simplified) */}
          <div className="h-10 flex items-center justify-center border-y border-border my-1">
            <span className="text-lg font-semibold text-primary">
              {/* A more sophisticated version would get this from bids/asks midpoint or last trade */}
              {asks[0] && bids[0] ? ((asks[0].price + bids[0].price) / 2).toFixed(2) : '---.--'}
            </span>
            <span className="text-xs text-muted-foreground ml-1">{quoteAsset}</span>
          </div>
          
          {/* Bids */}
           <div className="flex flex-col h-1/2">
             <ScrollArea className="flex-grow">
                <Table>
                    <TableBody>
                    {cumulativeBids.slice(0,15).map((bid, index) => ( // Show top 15 bids
                        <OrderRow key={`bid-${index}-${bid.price}`} {...bid} type="bid"/>
                    ))}
                    </TableBody>
                </Table>
            </ScrollArea>
            {/* Headers for bids can be here if preferred at bottom, or mirror ask headers if scroll direction is same */}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

