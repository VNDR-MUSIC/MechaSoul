
"use client";

import type { OpenOrderEntry } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

interface OpenOrdersTableProps {
  openOrders: OpenOrderEntry[];
  onCancelOrder: (orderId: string) => void;
}

export function OpenOrdersTable({ openOrders, onCancelOrder }: OpenOrdersTableProps) {
  const { toast } = useToast();

  const handleCancel = (orderId: string) => {
    onCancelOrder(orderId); // This would update parent state
    toast({
      title: "Order Cancelled",
      description: `Order ${orderId} has been cancelled. (Simulated)`,
    });
  };
  
  const getStatusBadgeVariant = (status: OpenOrderEntry['status']) => {
    switch (status) {
      case 'open': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'partially_filled': return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <Card className="bg-card/70 backdrop-blur-md">
      <CardHeader className="p-3">
        <CardTitle className="text-base font-semibold text-foreground/90">Open Orders</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {openOrders.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground">
            <p>You have no open orders.</p>
          </div>
        ) : (
          <ScrollArea className="h-[200px]"> {/* Adjust height as needed */}
            <Table className="text-xs">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground">Pair</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground">Type</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground">Side</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Price</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Amount</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Filled</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground">Status</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-right">Date</TableHead>
                  <TableHead className="p-1 h-7 font-normal text-muted-foreground text-center">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {openOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/10 h-7">
                    <TableCell className="p-1 text-foreground/90">{order.pair}</TableCell>
                    <TableCell className="p-1 text-foreground/80 capitalize">{order.type}</TableCell>
                    <TableCell className={`p-1 capitalize font-medium ${order.side === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                      {order.side}
                    </TableCell>
                    <TableCell className="p-1 text-right text-foreground/80">{order.price.toFixed(2)}</TableCell>
                    <TableCell className="p-1 text-right text-foreground/80">{order.amount.toFixed(4)}</TableCell>
                    <TableCell className="p-1 text-right text-foreground/80">
                      {((order.filledAmount / order.amount) * 100).toFixed(0)}%
                    </TableCell>
                    <TableCell className="p-1">
                      <Badge variant="outline" className={`text-xs ${getStatusBadgeVariant(order.status)}`}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="p-1 text-right text-muted-foreground">{format(new Date(order.createdAt), 'MM/dd HH:mm')}</TableCell>
                    <TableCell className="p-1 text-center">
                      <Button variant="ghost" size="icon" className="h-5 w-5 text-muted-foreground hover:text-red-500" onClick={() => handleCancel(order.id)}>
                        <XCircle size={14} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}

