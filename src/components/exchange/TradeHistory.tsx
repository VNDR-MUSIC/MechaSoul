
"use client";

import type { TradeEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';

interface TradeHistoryProps {
  trades: TradeEntry[];
  assetPairSymbol: string; // e.g. "MECHA/VSD"
}

export function TradeHistory({ trades, assetPairSymbol }: TradeHistoryProps) {
  const [, quoteAsset] = assetPairSymbol.split('/');

  return (
    <Card className="bg-card/70 backdrop-blur-md">
      <CardHeader className="p-3">
        <CardTitle className="text-base font-semibold text-foreground/90">Live Trades</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[200px]"> {/* Adjust height as needed */}
          <Table className="text-xs">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="p-1 h-7 font-normal text-muted-foreground">Price ({quoteAsset})</TableHead>
                <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Size</TableHead>
                <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                    Awaiting live trade data...
                  </TableCell>
                </TableRow>
              ) : (
                trades.map((trade) => (
                  <TableRow key={trade.id} className="hover:bg-muted/10 h-6">
                    <TableCell className={`p-1 font-medium ${trade.side === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                      {trade.price.toFixed(2)}
                    </TableCell>
                    <TableCell className="p-1 text-right text-foreground/80">{trade.size.toFixed(4)}</TableCell>
                    <TableCell className="p-1 text-right text-muted-foreground">{format(new Date(trade.time), 'HH:mm:ss')}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
