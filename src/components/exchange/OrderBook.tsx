
"use client";

import type { MarketplaceListing } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ImagePlaceholder } from '../game/ImagePlaceholder';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';


interface OrderBookProps {
  listings: MarketplaceListing[];
  assetPairSymbol: string; // e.g. "MECHA/VSD"
  onSelectListing: (listing: MarketplaceListing) => void;
  selectedListingId: string | null;
  currentUserId: string | null;
}

export function OrderBook({ listings, assetPairSymbol, onSelectListing, selectedListingId, currentUserId }: OrderBookProps) {
  const [baseAsset, quoteAsset] = assetPairSymbol.split('/');

  const OrderRow = ({ listing }: { listing: MarketplaceListing }) => {
    const isOwner = currentUserId === listing.sellerUid;
    const isPlatformOwned = listing.sellerUid === 'platform-owned';

    return (
      <TableRow 
        className={cn(
            "text-xs hover:bg-muted/20 relative h-10 cursor-pointer",
            selectedListingId === listing.listingId && "bg-primary/20 hover:bg-primary/30",
            isOwner && "bg-yellow-500/10 hover:bg-yellow-500/20 cursor-not-allowed"
        )}
        onClick={() => onSelectListing(listing)}
      >
        <TableCell className="p-1.5 font-medium text-green-400">{listing.price.toFixed(2)}</TableCell>
        <TableCell className="p-1.5 flex items-center gap-2 text-foreground/80">
           <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="w-8 h-8 rounded-md overflow-hidden flex-shrink-0 relative cursor-pointer">
                        {listing.mechaImageUrl ? 
                        <Image src={listing.mechaImageUrl} alt={listing.mechaName} layout="fill" objectFit="cover" data-ai-hint="mecha" /> :
                        <ImagePlaceholder iconType="mecha" className="w-full h-full" data-ai-hint="mecha" />
                        }
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <div className="relative w-40 h-52">
                        {listing.mechaImageUrl ? 
                        <Image src={listing.mechaImageUrl} alt={listing.mechaName} layout="fill" objectFit="cover" className="rounded-md" data-ai-hint="mecha" /> :
                        <ImagePlaceholder iconType="mecha" className="w-full h-full" data-ai-hint="mecha" />
                        }
                    </div>
                </TooltipContent>
            </Tooltip>
           </TooltipProvider>
           <div className="truncate">
             <p className="truncate font-medium">{listing.mechaName}</p>
             <p className="text-muted-foreground text-[0.65rem] truncate">{listing.mechaCoreClass}</p>
              {isPlatformOwned && <Badge variant="secondary" className="text-[0.6rem] h-auto p-0.5 px-1.5 mt-0.5">Platform</Badge>}
           </div>
        </TableCell>
        <TableCell className="p-1.5 text-right text-foreground/80 hidden sm:table-cell">{listing.mechaRarity}</TableCell>
      </TableRow>
    );
  };

  return (
    <Card className="bg-card/70 backdrop-blur-md h-full flex flex-col">
      <CardHeader className="p-3">
        <CardTitle className="text-base font-semibold text-foreground/90">Marketplace Listings</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-grow overflow-hidden">
         <Table className="text-xs">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="p-1.5 h-8 font-normal text-muted-foreground w-1/4">Price ({quoteAsset})</TableHead>
                  <TableHead className="p-1.5 h-8 font-normal text-muted-foreground w-1/2">Mecha</TableHead>
                  <TableHead className="p-1.5 h-8 font-normal text-muted-foreground text-right hidden sm:table-cell w-1/4">Rarity</TableHead>
                </TableRow>
              </TableHeader>
            </Table>
        <ScrollArea className="h-[calc(100%-3rem)]">
          <Table>
            <TableBody>
              {listings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                    No Mechas listed for sale.
                  </TableCell>
                </TableRow>
              ) : (
                listings.map((listing) => (
                  <OrderRow key={listing.listingId} listing={listing} />
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
