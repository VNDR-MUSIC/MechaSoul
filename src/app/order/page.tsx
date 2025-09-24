
"use client";

import { useState, useEffect, useMemo } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { AssetPairSelector } from '@/components/exchange/AssetPairSelector';
import { PriceChartPlaceholder } from '@/components/exchange/PriceChartPlaceholder';
import { OrderForm } from '@/components/exchange/OrderForm';
import { OrderBook } from '@/components/exchange/OrderBook';
import { TradeHistory } from '@/components/exchange/TradeHistory';
import { OpenOrdersTable } from '@/components/exchange/OpenOrdersTable';
import type { AssetPair, OrderBookEntry, TradeEntry, OpenOrderEntry, AssetBalance, Mecha, MarketplaceListing } from '@/lib/types';
import { CandlestickChart, RefreshCw, Bot, Search, PlusCircle, HelpCircle, Info, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { purchaseMecha } from '@/lib/marketplace-actions';
import { mockMarketplaceListings } from '@/lib/mockData';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Balances } from '@/components/exchange/Balances';
import Link from 'next/link';
import { MarketplaceGuideModal } from '@/components/exchange/MarketplaceGuideModal';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const VSD_ICON_URL = "https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png";
const MECHA_ICON_URL = "https://placehold.co/32x32/8E24AA/FFFFFF?text=M";
const MARKETPLACE_COLLECTION = 'mechasoulv1p_db_marketplace_listings';

export default function OrderPage() {
  const [assetPair, setAssetPair] = useState<AssetPair | null>(null);
  const [orderBook, setOrderBook] = useState<MarketplaceListing[]>([]);
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { user, vsdLiteBalance, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  
  // Static asset pair for "MECHA/VSD"
  useEffect(() => {
    setAssetPair({
      baseAsset: 'MECHA',
      quoteAsset: 'VSD',
      symbol: 'MECHA/VSD',
      baseAssetIconUrl: MECHA_ICON_URL,
      quoteAssetIconUrl: VSD_ICON_URL,
      baseAssetAiHint: 'mecha token',
      quoteAssetAiHint: 'token currency',
    });
  }, []);

  // Listen for real-time marketplace updates and merge with mock data
  useEffect(() => {
    if (!db) {
        setOrderBook(mockMarketplaceListings); // Fallback to mock data if db is not available
        return;
    };

    const q = query(
      collection(db, MARKETPLACE_COLLECTION),
      where("status", "==", "active")
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const firestoreListings = querySnapshot.docs.map(doc => ({
        listingId: doc.id,
        ...doc.data()
      } as MarketplaceListing));
      
      const combinedListings = [...firestoreListings, ...mockMarketplaceListings];

      // Sort by price on the client side
      const sortedListings = combinedListings.sort((a, b) => a.price - b.price);
      setOrderBook(sortedListings);

      // Update asset pair info based on listings
      if (sortedListings.length > 0) {
        const prices = sortedListings.map(l => l.price);
        const high24h = Math.max(...prices);
        const low24h = Math.min(...prices);
        const lastPrice = sortedListings[sortedListings.length - 1].price;
        setAssetPair(prev => prev ? { ...prev, lastPrice, high24h, low24h } : null);
      } else {
        setAssetPair(prev => prev ? { ...prev, lastPrice: 0, high24h: 0, low24h: 0 } : null);
      }
    }, (error) => {
      console.error("Error fetching marketplace listings: ", error);
      toast({ variant: 'destructive', title: "Error", description: "Could not load marketplace listings." });
      setOrderBook(mockMarketplaceListings); // Fallback to mock data on error
    });

    return () => unsubscribe();
  }, [toast]);

  const filteredOrderBook = useMemo(() => {
    if (!searchTerm) return orderBook;
    return orderBook.filter(listing => 
      listing.mechaName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [orderBook, searchTerm]);

  const handleSelectListing = (listing: MarketplaceListing) => {
    if(user && listing.sellerUid === user.uid) {
        toast({
            variant: "default",
            title: "Your Listing",
            description: "You cannot buy your own Mecha.",
        });
        setSelectedListing(null);
        return;
    }
     if (listing.sellerUid === 'platform-owned') {
        toast({ title: "Platform Listing Selected", description: "This is a platform-owned Mecha, ready for purchase." });
    }
    setSelectedListing(listing);
  };
  
  const handlePurchase = async () => {
    if (!user || !selectedListing) {
      toast({ variant: 'destructive', title: "Error", description: "You must be signed in to purchase a Mecha." });
      return;
    }
    
    // Handle platform-owned mecha purchase simulation
    if (selectedListing.sellerUid === 'platform-owned') {
        toast({ title: "Purchase Simulated", description: `You 'bought' the platform-owned Mecha ${selectedListing.mechaName}. In a real scenario, this would create a new Mecha in your collection.`});
        setSelectedListing(null);
        // Here you might deduct VSD and create a new Mecha for the user.
        // For now, it's just a simulation.
        return;
    }

    if (vsdLiteBalance < selectedListing.price) {
      toast({ variant: 'destructive', title: "Insufficient Funds", description: `You need ${selectedListing.price} VSD Lite.` });
      return;
    }
    
    setIsSubmitting(true);
    try {
        const result = await purchaseMecha(selectedListing.listingId, user.uid);
        if (result.success) {
            toast({ title: "Purchase Successful!", description: `You are now the owner of ${selectedListing.mechaName}.` });
            setSelectedListing(null);
        } else {
            throw new Error(result.error || "Purchase failed due to an unknown error.");
        }
    } catch (error: any) {
        toast({ variant: 'destructive', title: "Purchase Failed", description: error.message });
    } finally {
        setIsSubmitting(false);
    }
  };

  const userBalances: AssetBalance[] = [
    { asset: 'VSD', total: vsdLiteBalance, available: vsdLiteBalance, iconUrl: VSD_ICON_URL, aiHint: "token currency" },
  ];

  if (!assetPair) {
    return (
      <div className="flex justify-center items-center h-screen">
        <CandlestickChart className="h-12 w-12 animate-pulse text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading Marketplace...</p>
      </div>
    );
  }

  return (
    <>
    <div className="space-y-4">
      <PageTitle 
        title="Mecha Marketplace" 
        subtitle={<>Buy and sell minted Mechas. All prices are in <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={48} height={48} className="inline-block h-4 w-4 relative -top-px mx-0.5" data-ai-hint="token currency" /> VSD Lite.</>}
        icon={<Bot size={32} />}
        actions={
            <div className="flex items-center gap-2">
                 <Button asChild>
                    <Link href="/my-mechas">
                        <PlusCircle size={16} className="mr-2" /> List Your Mecha for Sale
                    </Link>
                 </Button>
                  <Button onClick={() => setIsGuideOpen(true)} variant="outline" size="sm">
                    <HelpCircle size={16} className="mr-2" /> How does this work?
                  </Button>
            </div>
        }
      />
      
      {!user && !authLoading && (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Welcome, Guest!</AlertTitle>
          <AlertDescription className="flex items-center justify-between">
            <span>You are browsing the marketplace. Please sign in or create an account to buy Mechas or list your own.</span>
            <Button asChild size="sm">
              <Link href="/login"><LogIn className="mr-2 h-4 w-4" /> Sign In</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}
      
      <AssetPairSelector assetPairs={[assetPair]} selectedPair={assetPair} onPairChange={() => {}} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-3 space-y-4">
          <OrderForm 
            assetPair={assetPair} 
            balances={userBalances}
            selectedListing={selectedListing}
            isSubmitting={isSubmitting}
            onPurchase={handlePurchase}
          />
          <Balances balances={userBalances} />
        </div>

        <div className="lg:col-span-6 space-y-4">
          <PriceChartPlaceholder /> 
          <OpenOrdersTable openOrders={[]} onCancelOrder={() => {}}/>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground z-10" />
            <Input 
              placeholder="Search Mechas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 text-white placeholder:text-white/50 bg-menu-gradient bg-[length:200%_200%] animate-menu-gradient border-primary/50 text-glow-white-extreme"
            />
          </div>
          <OrderBook 
            listings={filteredOrderBook} 
            assetPairSymbol={assetPair.symbol} 
            onSelectListing={handleSelectListing}
            selectedListingId={selectedListing?.listingId || null}
            currentUserId={user?.uid || null}
          />
          <TradeHistory trades={[]} assetPairSymbol={assetPair.symbol} />
        </div>
      </div>
    </div>
    <MarketplaceGuideModal isOpen={isGuideOpen} onOpenChange={setIsGuideOpen} />
    </>
  );
}
