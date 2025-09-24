
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Handshake, Loader2, AlertTriangle, ArrowRightLeft, Check, X, Hourglass, Trash2, LogIn } from 'lucide-react';
import type { P2PTrade } from '@/lib/types';
import { getTradesForUser, acceptP2PTrade, rejectP2PTrade, cancelP2PTrade } from '@/lib/p2p-trade-actions';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';

export default function TradesPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [trades, setTrades] = useState<P2PTrade[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  const fetchTrades = useCallback(async () => {
    if (!user) {
      setTrades([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const userTrades = await getTradesForUser(user.uid);
      setTrades(userTrades);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch your trades.' });
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    if (!authLoading) {
      fetchTrades();
    }
  }, [fetchTrades, authLoading]);

  const handleAccept = async (tradeId: string) => {
    if (!user) return;
    setIsProcessing(tradeId);
    try {
      const result = await acceptP2PTrade(tradeId, user.uid);
      if (result.success) {
        toast({ title: 'Trade Accepted!', description: 'Mecha and VSD Lite have been exchanged.' });
        fetchTrades();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Accept Failed', description: (error as Error).message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleReject = async (tradeId: string) => {
    if (!user) return;
    setIsProcessing(tradeId);
    try {
      const result = await rejectP2PTrade(tradeId, user.uid);
      if (result.success) {
        toast({ title: 'Trade Rejected' });
        fetchTrades();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Reject Failed', description: (error as Error).message });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleCancel = async (tradeId: string) => {
    if (!user) return;
    setIsProcessing(tradeId);
    try {
      const result = await cancelP2PTrade(tradeId, user.uid);
      if (result.success) {
        toast({ title: 'Trade Offer Cancelled' });
        fetchTrades();
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Cancel Failed', description: (error as Error).message });
    } finally {
      setIsProcessing(null);
    }
  };

  if (authLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="space-y-8">
        <PageTitle title="Peer-to-Peer Trades" subtitle="Directly make offers on Mechas owned by other players." icon={<Handshake size={36} />} />
        <Alert variant="default" className="border-accent/30 bg-accent/10">
            <LogIn className="h-5 w-5 text-accent" />
            <AlertTitle className="text-accent">Authentication Required</AlertTitle>
            <AlertDescription>
                You must be signed in to manage your trades. Please <Link href="/login" className="font-semibold underline hover:text-accent-foreground">sign in</Link> to continue.
            </AlertDescription>
        </Alert>
      </div>
    );
  }

  const incomingTrades = trades.filter(t => t.sellerId === user?.uid && t.status === 'pending');
  const outgoingTrades = trades.filter(t => t.initiatorId === user?.uid && t.status === 'pending');
  const completedTrades = trades.filter(t => t.status === 'completed' || t.status === 'rejected' || t.status === 'cancelled');

  const TradeCard = ({ trade, type }: { trade: P2PTrade, type: 'incoming' | 'outgoing' | 'completed' }) => {
    const isProcessingThis = isProcessing === trade.id;
    return (
      <Card key={trade.id} className="bg-card/80 backdrop-blur-sm">
        <CardContent className="p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-20 relative rounded-md overflow-hidden border">
              {trade.mechaImageUrl ? <Image src={trade.mechaImageUrl} alt={trade.mechaName} fill style={{ objectFit: 'cover' }} sizes="64px" data-ai-hint="mecha portrait"/> : <ImagePlaceholder iconType="mecha" data-ai-hint="mecha portrait" />}
            </div>
            <div>
              <p className="font-semibold text-foreground">{trade.mechaName}</p>
              <p className="text-sm text-muted-foreground">{type === 'incoming' ? `Offer from ${trade.initiatorId.substring(0, 6)}...` : `Offer to ${trade.sellerId.substring(0, 6)}...`}</p>
              <p className="font-bold text-lg text-primary flex items-center">{trade.offerAmount} VSD</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {type === 'incoming' && (
              <>
                <Button size="sm" onClick={() => handleAccept(trade.id)} disabled={isProcessingThis}>{isProcessingThis ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4"/>} Accept</Button>
                <Button size="sm" variant="destructive" onClick={() => handleReject(trade.id)} disabled={isProcessingThis}>{isProcessingThis ? <Loader2 className="h-4 w-4 animate-spin"/> : <X className="h-4 w-4"/>} Reject</Button>
              </>
            )}
            {type === 'outgoing' && (
              <Button size="sm" variant="outline" onClick={() => handleCancel(trade.id)} disabled={isProcessingThis}>{isProcessingThis ? <Loader2 className="h-4 w-4 animate-spin"/> : <Trash2 className="h-4 w-4"/>} Cancel Offer</Button>
            )}
            {type === 'completed' && (
                <p className={`text-sm font-semibold ${trade.status === 'completed' ? 'text-green-400' : 'text-red-400'}`}>{trade.status}</p>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-8">
      <PageTitle title="Peer-to-Peer Trades" subtitle="Directly make offers on Mechas owned by other players." icon={<Handshake size={36} />} />

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ArrowRightLeft className="text-primary"/>Incoming Offers</CardTitle>
              <CardDescription>Offers from other players for your Mechas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {incomingTrades.length > 0 ? incomingTrades.map(trade => <TradeCard key={trade.id} trade={trade} type="incoming"/>) : <p className="text-muted-foreground text-sm text-center py-4">No incoming offers.</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><ArrowRightLeft className="text-accent"/>Outgoing Offers</CardTitle>
              <CardDescription>Offers you have made on other players' Mechas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {outgoingTrades.length > 0 ? outgoingTrades.map(trade => <TradeCard key={trade.id} trade={trade} type="outgoing"/>) : <p className="text-muted-foreground text-sm text-center py-4">You have no pending outgoing offers.</p>}
            </CardContent>
          </Card>
          <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle>Trade History</CardTitle>
                    <CardDescription>Your completed, rejected, or cancelled trades.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {completedTrades.length > 0 ? completedTrades.map(trade => <TradeCard key={trade.id} trade={trade} type="completed"/>) : <p className="text-muted-foreground text-sm text-center py-4">No trade history.</p>}
                </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
