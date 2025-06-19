
"use client";

import type { OrderBookEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';

interface OrderBookProps {
  bids: OrderBookEntry[];
  asks: OrderBookEntry[];
  assetPairSymbol: string; // e.g. "MECHA/VSD"
  lastPrice?: number; // Added to display current price
}

// Function to calculate cumulative totals for display
const calculateCumulative = (orders: OrderBookEntry[], side: 'bid' | 'ask'): OrderBookEntry[] => {
  let cumulativeSize = 0;
  return orders.map(order => {
    const currentSize = side === 'ask' ? 1 : order.size; // Ask size is always 1 for unique items
    cumulativeSize += currentSize;
    return { ...order, size: currentSize, total: cumulativeSize };
  });
};


export function OrderBook({ bids, asks, assetPairSymbol, lastPrice }: OrderBookProps) {
  const [baseAsset, quoteAsset] = assetPairSymbol.split('/');
  const cumulativeBids = calculateCumulative([...bids].sort((a,b) => b.price - a.price), 'bid');
  const cumulativeAsks = calculateCumulative([...asks].sort((a,b) => a.price - b.price), 'ask');

  const maxCumulative = Math.max(
    cumulativeBids[cumulativeBids.length - 1]?.total || 0,
    cumulativeAsks[cumulativeAsks.length - 1]?.total || 0
  );
  
  const OrderRow = ({ price, size, total, type }: OrderBookEntry & {type: 'bid' | 'ask'}) => {
    const percentage = total && maxCumulative > 0 ? (total / maxCumulative) * 100 : 0;
    const barColor = type === 'bid' ? 'bg-green-500/30' : 'bg-red-500/30';
    const textColor = type === 'bid' ? 'text-green-400' : 'text-red-400';
    const displaySize = type === 'ask' ? 1 : size.toFixed(4);
    const displayTotal = type === 'ask' ? total?.toFixed(0) : total?.toFixed(4); // Ask total is count

    return (
      <TableRow className="text-xs hover:bg-muted/10 relative h-6">
        <TableCell className={`p-1 font-medium ${textColor}`}>{price.toFixed(2)}</TableCell>
        <TableCell className="p-1 text-right text-foreground/80">{displaySize}</TableCell>
        <TableCell className="p-1 text-right text-foreground/80 hidden sm:table-cell">{displayTotal}</TableCell>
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
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Amount ({baseAsset})</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right hidden sm:table-cell">Count</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
            <ScrollArea className="flex-grow">
              <Table>
                <TableBody>
                  {cumulativeAsks.slice(0,15).reverse().map((ask, index) => ( 
                     <OrderRow key={`ask-${index}-${ask.price}`} {...ask} type="ask"/>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </div>

          {/* Current Price Indicator (Simplified) */}
          <div className="h-10 flex items-center justify-center border-y border-border my-1">
            <span className="text-lg font-semibold text-primary">
              {asks[0] && bids[0] ? ((asks[0].price + bids[0].price) / 2).toFixed(2) : lastPrice?.toFixed(2) || '---.--'}
            </span>
            <span className="text-xs text-muted-foreground ml-1">{quoteAsset}</span>
          </div>
          
          {/* Bids */}
           <div className="flex flex-col h-1/2">
             <Table className="text-xs">
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                    <TableHead className="p-1 h-7 font-normal text-muted-foreground">Price ({quoteAsset})</TableHead>
                    <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Amount ({baseAsset})</TableHead>
                    <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right hidden sm:table-cell">Total</TableHead>
                    </TableRow>
                </TableHeader>
            </Table>
             <ScrollArea className="flex-grow">
                <Table>
                    <TableBody>
                    {cumulativeBids.slice(0,15).map((bid, index) => ( 
                        <OrderRow key={`bid-${index}-${bid.price}`} {...bid} type="bid"/>
                    ))}
                    </TableBody>
                </Table>
            </ScrollArea>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
