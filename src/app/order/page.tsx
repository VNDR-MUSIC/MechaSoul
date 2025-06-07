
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
// Removed initialMockMechas import

const VSD_ICON_URL = "https://indiemedia.llc/vsdlogo.jpg";
const SOUL_ICON_URL = "https://placehold.co/32x32/A78BFA/4C1D95?text=S"; 
const DEFAULT_MECHA_ICON_URL = "https://placehold.co/32x32/A5B4FC/312E81?text=M";

export default function OrderPage() {
  const [selectedPair, setSelectedPair] = useState<AssetPair | null>(null);
  const [assetPairs, setAssetPairs] = useState<AssetPair[]>([]);
  const [orderBook, setOrderBook] = useState<{ bids: OrderBookEntry[], asks: OrderBookEntry[] }>({ bids: [], asks: [] });
  const [trades, setTrades] = useState<TradeEntry[]>([]);
  const [openOrders, setOpenOrders] = useState<OpenOrderEntry[]>([]);
  const [balances, setBalances] = useState<AssetBalance[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (isClient) {
      const preferredMechaIconRaw = localStorage.getItem('preferredMechaTokenIcon');
      let mechaTokenIconUrl = DEFAULT_MECHA_ICON_URL;
      let mechaTokenAiHint = "mecha token symbol";

      if (preferredMechaIconRaw) {
        try {
          const preferredIconData = JSON.parse(preferredMechaIconRaw);
          mechaTokenIconUrl = preferredIconData.imageUrl || DEFAULT_MECHA_ICON_URL;
          mechaTokenAiHint = preferredIconData.name ? `${preferredIconData.name.toLowerCase()} mecha artwork` : "mecha token artwork";
        } catch (e) {
          console.error("Error parsing preferredMechaTokenIcon", e);
        }
      }

      const initialAssetPairs: AssetPair[] = [
        { 
          baseAsset: 'MECHA', 
          quoteAsset: 'VSD', 
          symbol: 'MECHA/VSD', 
          lastPrice: 0, 
          priceChangePercent: 0,
          high24h: 0,
          low24h: 0,
          volume24hBase: 0,
          volume24hQuote: 0,
          baseAssetIconUrl: mechaTokenIconUrl,
          quoteAssetIconUrl: VSD_ICON_URL,
          baseAssetAiHint: mechaTokenAiHint,
          quoteAssetAiHint: "token currency",
        },
        { 
          baseAsset: 'SOUL', 
          quoteAsset: 'VSD', 
          symbol: 'SOUL/VSD', 
          lastPrice: 0, 
          priceChangePercent: 0,
          high24h: 0,
          low24h: 0,
          volume24hBase: 0,
          volume24hQuote: 0,
          baseAssetIconUrl: SOUL_ICON_URL,
          quoteAssetIconUrl: VSD_ICON_URL,
          baseAssetAiHint: "soul token symbol",
          quoteAssetAiHint: "token currency",
         },
      ];
      setAssetPairs(initialAssetPairs);
      if (initialAssetPairs.length > 0) {
        setSelectedPair(initialAssetPairs[0]);
      }

      const initialBalances: AssetBalance[] = [
        { asset: 'VSD', total: 0, available: 0, iconUrl: VSD_ICON_URL, aiHint: "token currency" },
        { asset: 'MECHA', total: 0, available: 0, iconUrl: mechaTokenIconUrl, aiHint: mechaTokenAiHint },
        { asset: 'SOUL', total: 0, available: 0, iconUrl: SOUL_ICON_URL, aiHint: "soul token symbol" },
      ];
      setBalances(initialBalances);
      
      // Initialize other data as empty
      setOrderBook({ bids: [], asks: [] });
      setTrades([]);
      setOpenOrders([]);
    }
  }, [isClient]);


  useEffect(() => {
    if (selectedPair) {
      // Simulate fetching new data for the selected pair or just reset
      setOrderBook({ bids: [], asks: [] }); // No mock generation
      setTrades([]); // No mock generation
    }
  }, [selectedPair]);

  const handlePairChange = (symbol: string) => {
    const newPair = assetPairs.find(p => p.symbol === symbol);
    if (newPair) {
      setSelectedPair(newPair);
    }
  };
  
  const handleCancelOrder = (orderId: string) => {
    setOpenOrders(prevOrders => prevOrders.filter(order => order.id !== orderId));
  };

  const refreshData = () => {
    // In a real app, this would re-fetch data. For now, it just resets to empty.
    if (selectedPair) {
        setOrderBook({ bids: [], asks: [] });
        setTrades([]);
    }
    // Balances and open orders would also be re-fetched.
  };
  
  if (!isClient || !selectedPair) { 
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
      
      <AssetPairSelector assetPairs={assetPairs} selectedPair={selectedPair} onPairChange={handlePairChange} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-3 space-y-4">
          <OrderForm assetPair={selectedPair} balances={balances} />
          <Balances balances={balances} />
        </div>

        <div className="lg:col-span-6 space-y-4">
          <PriceChartPlaceholder /> {/* This component uses its own internal mock data for display */}
          <OpenOrdersTable openOrders={openOrders} onCancelOrder={handleCancelOrder}/>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <OrderBook bids={orderBook.bids} asks={orderBook.asks} assetPairSymbol={selectedPair.symbol} />
          <TradeHistory trades={trades} assetPairSymbol={selectedPair.symbol} />
        </div>
      </div>
    </div>
  );
}
