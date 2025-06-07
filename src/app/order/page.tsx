
"use client";

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { AssetPairSelector } from '@/components/exchange/AssetPairSelector';
import { PriceChartPlaceholder } from '@/components/exchange/PriceChartPlaceholder';
import { OrderForm } from '@/components/exchange/OrderForm';
import { OrderBook } from '@/components/exchange/OrderBook';
import { TradeHistory } from '@/components/exchange/TradeHistory';
import { OpenOrdersTable } from '@/components/exchange/OpenOrdersTable';
import { Balances } from '@/components/exchange/Balances';
import type { AssetPair, OrderBookEntry, TradeEntry, OpenOrderEntry, AssetBalance } from '@/lib/types';
import { CandlestickChart, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { initialMockMechas } from '@/lib/mockData'; // Import to use Mecha image

const VSD_ICON_URL = "https://indiemedia.llc/vsdlogo.jpg";
const SOUL_ICON_URL = "https://placehold.co/32x32/A78BFA/4C1D95?text=S"; // Distinct SOUL token icon
const MECHA_TOKEN_ICON_URL = initialMockMechas[0]?.imageUrl || "https://placehold.co/32x32/A5B4FC/312E81?text=M";


const mockAssetPairs: AssetPair[] = [
  { 
    baseAsset: 'MECHA', 
    quoteAsset: 'VSD', 
    symbol: 'MECHA/VSD', 
    lastPrice: 150.75, 
    priceChangePercent: 2.35,
    high24h: 155.20,
    low24h: 148.50,
    volume24hBase: 120500,
    volume24hQuote: 18150375,
    baseAssetIconUrl: MECHA_TOKEN_ICON_URL,
    quoteAssetIconUrl: VSD_ICON_URL,
  },
  { 
    baseAsset: 'SOUL', 
    quoteAsset: 'VSD', 
    symbol: 'SOUL/VSD', 
    lastPrice: 25.10, 
    priceChangePercent: -1.15,
    high24h: 26.00,
    low24h: 24.80,
    volume24hBase: 500000,
    volume24hQuote: 12550000,
    baseAssetIconUrl: SOUL_ICON_URL,
    quoteAssetIconUrl: VSD_ICON_URL,
   },
];

const generateMockOrderBook = (midPrice: number, count: number = 20): { bids: OrderBookEntry[], asks: OrderBookEntry[] } => {
  const bids: OrderBookEntry[] = [];
  const asks: OrderBookEntry[] = [];
  let bidPrice = midPrice - 0.01;
  let askPrice = midPrice + 0.01;

  for (let i = 0; i < count; i++) {
    bids.push({ price: bidPrice, size: Math.random() * 10 + 1, type: 'bid' });
    bidPrice -= (Math.random() * 0.05 + 0.01);
    
    asks.push({ price: askPrice, size: Math.random() * 10 + 1, type: 'ask' });
    askPrice += (Math.random() * 0.05 + 0.01);
  }
  return { bids: bids.sort((a,b) => b.price - a.price), asks: asks.sort((a,b) => a.price - b.price) };
};

const generateMockTrades = (count: number = 30, midPrice: number): TradeEntry[] => {
  const trades: TradeEntry[] = [];
  let lastPrice = midPrice;
  for (let i = 0; i < count; i++) {
    const side = Math.random() > 0.5 ? 'buy' : 'sell';
    lastPrice = lastPrice + (Math.random() - 0.5) * 0.1; // Small price fluctuation
    trades.push({
      id: `trade-${Date.now() - i * 1000}-${i}`,
      price: parseFloat(lastPrice.toFixed(2)),
      size: parseFloat((Math.random() * 5 + 0.1).toFixed(4)),
      time: new Date(Date.now() - i * 1000 * (Math.random() * 5 + 1)).toISOString(),
      side,
    });
  }
  return trades.sort((a,b) => new Date(b.time).getTime() - new Date(a.time).getTime());
};

const mockBalances: AssetBalance[] = [
  { asset: 'VSD', total: 10000, available: 8500.50, iconUrl: VSD_ICON_URL },
  { asset: 'MECHA', total: 50, available: 45.1234, iconUrl: MECHA_TOKEN_ICON_URL },
  { asset: 'SOUL', total: 200, available: 150.9876, iconUrl: SOUL_ICON_URL },
];

const mockOpenOrders: OpenOrderEntry[] = [
    { id: 'order1', pair: 'MECHA/VSD', side: 'buy', type: 'limit', price: 149.50, amount: 2, filledAmount: 0, status: 'open', createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: 'order2', pair: 'SOUL/VSD', side: 'sell', type: 'limit', price: 25.50, amount: 50, filledAmount: 20, status: 'partially_filled', createdAt: new Date(Date.now() - 7200000).toISOString() },
];


export default function OrderPage() {
  const [selectedPair, setSelectedPair] = useState<AssetPair>(mockAssetPairs[0]);
  const [orderBook, setOrderBook] = useState<{ bids: OrderBookEntry[], asks: OrderBookEntry[] }>({ bids: [], asks: [] });
  const [trades, setTrades] = useState<TradeEntry[]>([]);
  const [openOrders, setOpenOrders] = useState<OpenOrderEntry[]>(mockOpenOrders);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Initial data load
    const midPrice = selectedPair.lastPrice || 150;
    setOrderBook(generateMockOrderBook(midPrice));
    setTrades(generateMockTrades(30, midPrice));
  }, [selectedPair]);

  const handlePairChange = (symbol: string) => {
    const newPair = mockAssetPairs.find(p => p.symbol === symbol);
    if (newPair) {
      setSelectedPair(newPair);
    }
  };
  
  const handleCancelOrder = (orderId: string) => {
    setOpenOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
  };

  const refreshData = () => {
    const midPrice = selectedPair.lastPrice || (selectedPair.symbol === 'MECHA/VSD' ? 150 : 25);
    setOrderBook(generateMockOrderBook(midPrice));
    setTrades(generateMockTrades(30, midPrice));
    // Potentially re-fetch open orders and balances if they were dynamic
  };
  
  if (!isClient) { // Prevents hydration errors for components that might use localStorage indirectly or for initial random data
    return (
      <div className="flex justify-center items-center h-screen">
        <CandlestickChart className="h-12 w-12 animate-pulse text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading Trading Terminal...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <PageTitle 
        title="Trading Terminal" 
        subtitle={`Trade ${selectedPair.baseAsset} with ${selectedPair.quoteAsset} and other assets.`}
        icon={<CandlestickChart size={32} />}
        actions={
            <Button onClick={refreshData} variant="outline" size="sm">
                <RefreshCw size={16} className="mr-2" /> Refresh Data
            </Button>
        }
      />
      
      <AssetPairSelector assetPairs={mockAssetPairs} selectedPair={selectedPair} onPairChange={handlePairChange} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column */}
        <div className="lg:col-span-3 space-y-4">
          <OrderForm assetPair={selectedPair} balances={mockBalances} />
          <Balances balances={mockBalances} />
        </div>

        {/* Center Column */}
        <div className="lg:col-span-6 space-y-4">
          <PriceChartPlaceholder />
          <OpenOrdersTable openOrders={openOrders} onCancelOrder={handleCancelOrder}/>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-3 space-y-4">
          <OrderBook bids={orderBook.bids} asks={orderBook.asks} assetPairSymbol={selectedPair.symbol} />
          <TradeHistory trades={trades} assetPairSymbol={selectedPair.symbol} />
        </div>
      </div>
    </div>
  );
}

