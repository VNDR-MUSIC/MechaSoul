
"use client";

import type { AssetBalance } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';

interface BalancesProps {
  balances: AssetBalance[];
}

export function Balances({ balances }: BalancesProps) {
  return (
    <Card className="bg-card/70 backdrop-blur-md">
      <CardHeader className="p-3">
        <CardTitle className="text-base font-semibold text-foreground/90">Balances</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-[150px]"> {/* Adjust height as needed */}
          <Table className="text-xs">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="p-1 h-7 font-normal text-muted-foreground">Asset</TableHead>
                <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Total</TableHead>
                <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Available</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {balances.map((balance) => {
                const iconSrc = balance.iconUrl || `https://placehold.co/32x32.png?text=${balance.asset.charAt(0)}`;
                const isPlaceholderIcon = !balance.iconUrl || balance.iconUrl.startsWith('https://placehold.co');
                let aiHint = "token symbol";
                if (balance.asset === 'VSD' && !isPlaceholderIcon) {
                  aiHint = "token currency";
                } else if (balance.asset === 'MECHA' && !isPlaceholderIcon) {
                  aiHint = "mecha token artwork";
                } else if (balance.asset === 'SOUL' && !isPlaceholderIcon) {
                    aiHint = "soul token symbol";
                }

                return (
                  <TableRow key={balance.asset} className="hover:bg-muted/10 h-7">
                    <TableCell className="p-1 flex items-center gap-1.5 text-foreground/90">
                      <Image 
                        src={iconSrc} 
                        alt={balance.asset} 
                        width={16} 
                        height={16} 
                        className="rounded-full" 
                        data-ai-hint={aiHint} 
                      />
                      {balance.asset}
                    </TableCell>
                    <TableCell className="p-1 text-right text-foreground/80">{balance.total.toFixed(balance.asset === 'VSD' ? 2 : 4)}</TableCell>
                    <TableCell className="p-1 text-right text-foreground/80">{balance.available.toFixed(balance.asset === 'VSD' ? 2 : 4)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

