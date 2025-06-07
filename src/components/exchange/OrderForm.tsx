
"use client";

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import type { AssetBalance, AssetPair } from '@/lib/types';
import Image from 'next/image';

interface OrderFormProps {
  assetPair: AssetPair;
  balances: AssetBalance[]; // To display available balance
}

export function OrderForm({ assetPair, balances }: OrderFormProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [total, setTotal] = useState('');

  const handleAmountChange = (value: string) => {
    setAmount(value);
    if (price && value) {
      setTotal((parseFloat(price) * parseFloat(value)).toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 8));
    } else if (orderType === 'market' && activeTab === 'buy' && value) {
      // For market buy, amount is in quote asset
      setTotal(value);
    } else {
      setTotal('');
    }
  };

  const handlePriceChange = (value: string) => {
    setPrice(value);
    if (amount && value) {
      setTotal((parseFloat(value) * parseFloat(amount)).toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 8));
    } else {
      setTotal('');
    }
  };
  
  const handleTotalChange = (value: string) => {
    setTotal(value);
    if (orderType === 'limit' && price && value) {
        setAmount((parseFloat(value) / parseFloat(price)).toFixed(8));
    } else if (orderType === 'market' && activeTab === 'buy' && value) {
        setAmount(value); // For market buy, total IS the amount in quote asset
    } else if (orderType === 'market' && activeTab === 'sell' && price && value) {
        // This case is a bit ambiguous for market sell total. Usually it's just amount of base.
        // For now, we'll just set amount directly.
    } else {
        // setAmount(''); // Avoid clearing amount if price is not set yet
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: `${activeTab === 'buy' ? 'Buy' : 'Sell'} Order Placed`,
      description: `${orderType.toUpperCase()} order for ${amount} ${assetPair.baseAsset} ${orderType === 'limit' ? `@ ${price} ${assetPair.quoteAsset}` : ''}. Total: ${total} ${assetPair.quoteAsset}. (Simulated)`,
    });
    // Reset form logic can be added here
    setPrice('');
    setAmount('');
    setTotal('');
  };

  const baseAssetBalance = balances.find(b => b.asset === assetPair.baseAsset)?.available || 0;
  const quoteAssetBalance = balances.find(b => b.asset === assetPair.quoteAsset)?.available || 0;
  
  const baseAssetIconUrl = balances.find(b => b.asset === assetPair.baseAsset)?.iconUrl;
  const quoteAssetIconUrl = balances.find(b => b.asset === assetPair.quoteAsset)?.iconUrl;
  const isBaseAssetPlaceholder = !baseAssetIconUrl || baseAssetIconUrl.startsWith('https://placehold.co');
  const isQuoteAssetPlaceholder = !quoteAssetIconUrl || quoteAssetIconUrl.startsWith('https://placehold.co');


  return (
    <Card className="bg-card/70 backdrop-blur-md">
      <CardHeader className="p-4">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'buy' | 'sell')} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="buy" className="data-[state=active]:bg-green-500/20 data-[state=active]:text-green-400">Buy {assetPair.baseAsset}</TabsTrigger>
            <TabsTrigger value="sell" className="data-[state=active]:bg-red-500/20 data-[state=active]:text-red-400">Sell {assetPair.baseAsset}</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        <form onSubmit={handleSubmit}>
          <div className="flex justify-between items-center mb-2">
            <Label htmlFor="orderType" className="text-xs text-muted-foreground">Order Type</Label>
            <Select value={orderType} onValueChange={(value) => setOrderType(value as 'limit' | 'market')}>
              <SelectTrigger id="orderType" className="h-8 text-xs w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="limit">Limit</SelectItem>
                <SelectItem value="market">Market</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {orderType === 'limit' && (
            <div className="space-y-1 mb-3">
              <Label htmlFor="price" className="text-xs text-muted-foreground">Price ({assetPair.quoteAsset})</Label>
              <Input id="price" type="number" placeholder="0.00" value={price} onChange={(e) => handlePriceChange(e.target.value)} className="text-sm" />
            </div>
          )}

          <div className="space-y-1 mb-3">
            <Label htmlFor="amount" className="text-xs text-muted-foreground">
                {orderType === 'market' && activeTab === 'buy' ? `Amount (${assetPair.quoteAsset} to spend)` : `Amount (${assetPair.baseAsset})`}
            </Label>
            <Input id="amount" type="number" placeholder="0.00" value={amount} onChange={(e) => handleAmountChange(e.target.value)} className="text-sm" />
          </div>
          
          {/* Percentage buttons for amount */}
          <div className="grid grid-cols-4 gap-1 mb-3">
            {[25, 50, 75, 100].map(pct => (
                <Button 
                    key={pct} 
                    type="button" 
                    variant="outline" 
                    className="text-xs h-6 px-1"
                    onClick={() => {
                        const balance = activeTab === 'buy' ? quoteAssetBalance : baseAssetBalance;
                        const targetAmount = (balance * pct) / 100;
                        if (orderType === 'market' && activeTab === 'buy') { // Market buy: amount is in quote asset
                            setAmount(targetAmount.toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 8));
                            handleAmountChange(targetAmount.toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 8)); // Recalculate total
                        } else if (orderType === 'limit' && price) { // Limit order: calculate base asset amount
                            const baseAmount = targetAmount / parseFloat(price);
                            setAmount(baseAmount.toFixed(8));
                            handleAmountChange(baseAmount.toFixed(8));
                        } else if (orderType === 'market' && activeTab === 'sell') { // Market sell: amount is in base asset
                             setAmount(targetAmount.toFixed(8));
                             handleAmountChange(targetAmount.toFixed(8));
                        } else if (orderType === 'limit' && !price && activeTab === 'buy') { // Limit buy, no price yet, amount is quote
                            setAmount(targetAmount.toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 8));
                            handleAmountChange(targetAmount.toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 8));
                        }
                         else { // Default: set base asset amount
                            setAmount(targetAmount.toFixed(8));
                            handleAmountChange(targetAmount.toFixed(8));
                        }
                    }}
                >
                    {pct}%
                </Button>
            ))}
          </div>


          <div className="space-y-1 mb-4">
            <Label htmlFor="total" className="text-xs text-muted-foreground">Total ({assetPair.quoteAsset})</Label>
            <Input id="total" type="number" placeholder="0.00" value={total} onChange={(e) => handleTotalChange(e.target.value)} className="text-sm" />
          </div>

          <div className="text-xs text-muted-foreground mb-3 space-y-1">
            <div className="flex justify-between">
                <span>Avbl ({assetPair.baseAsset}):</span>
                <span className="flex items-center">
                    {baseAssetBalance.toFixed(4)}
                    {baseAssetIconUrl && <Image src={baseAssetIconUrl} alt={assetPair.baseAsset} width={12} height={12} className="ml-1 rounded-full" data-ai-hint={isBaseAssetPlaceholder ? "token symbol" : `${assetPair.baseAsset.toLowerCase()} token artwork`}/>}
                </span>
            </div>
            <div className="flex justify-between">
                <span>Avbl ({assetPair.quoteAsset}):</span>
                <span className="flex items-center">
                    {quoteAssetBalance.toFixed(assetPair.quoteAsset === 'VSD' ? 2 : 4)}
                    {quoteAssetIconUrl && <Image src={quoteAssetIconUrl} alt={assetPair.quoteAsset} width={12} height={12} className="ml-1 rounded-full" data-ai-hint={isQuoteAssetPlaceholder ? "token symbol" : (assetPair.quoteAsset === 'VSD' ? "token currency" : `${assetPair.quoteAsset.toLowerCase()} token`)}/>}
                </span>
            </div>
          </div>

          <Button type="submit" className={`w-full ${activeTab === 'buy' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} text-white`}>
            {activeTab === 'buy' ? 'Buy' : 'Sell'} {assetPair.baseAsset}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

