"use client";

import { useState, useEffect } from 'react';
import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import type { Mecha } from '@/lib/types';
import { Bot, Info, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

// Mock data for owned Mechas
const initialMockMechas: Mecha[] = [
  { 
    id: 'mecha-001', 
    name: 'Omega Sentinel', 
    coreClass: 'Juggernaut', 
    rarity: 'Legendary', 
    description: 'A heavily armored guardian capable of withstanding immense damage. Its primary weapon is a gauss cannon.',
    imageUrl: 'https://placehold.co/300x400/E81123/FFFFFF.png?text=Omega',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaID-001',
    stats: { power: 90, armor: 95, speed: 30, syncRate: 60, luck: 50 },
    minted: true,
    owner: '0x1234...AbCd'
  },
  { 
    id: 'mecha-002', 
    name: 'Stealth Striker', 
    coreClass: 'Infiltrator', 
    rarity: 'Epic', 
    description: 'An agile assassin excelling in covert operations and swift takedowns. Uses energy daggers.',
    imageUrl: 'https://placehold.co/300x400/4A148C/FFFFFF.png?text=Stealth',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaID-002',
    stats: { power: 75, armor: 50, speed: 90, syncRate: 70, luck: 65 },
    minted: false,
  },
  { 
    id: 'mecha-003', 
    name: 'Sky Hunter', 
    coreClass: 'Sniper', 
    rarity: 'Rare', 
    description: 'A long-range specialist with advanced targeting systems. Prefers aerial combat.',
    imageUrl: 'https://placehold.co/300x400/0078D4/FFFFFF.png?text=Sky',
    qrCodeUrl: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaID-003',
    stats: { power: 80, armor: 40, speed: 70, syncRate: 75, luck: 55 },
  },
];

export default function MyMechasPage() {
  const [myMechas, setMyMechas] = useState<Mecha[]>([]);
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // In a real app, fetch user's mechas. For now, use mock data.
    // Add some randomly generated ones if localstorage indicates some were forged
    const storedForgedMecha = localStorage.getItem('lastForgedMecha');
    if (storedForgedMecha) {
        try {
            const forged = JSON.parse(storedForgedMecha);
             // Make sure it's not already in initialMockMechas to avoid duplicates if page reloads
            if (!initialMockMechas.find(m => m.id === forged.id)) {
                 setMyMechas([forged, ...initialMockMechas]);
            } else {
                 setMyMechas(initialMockMechas);
            }
        } catch (e) {
            setMyMechas(initialMockMechas);
        }
    } else {
        setMyMechas(initialMockMechas);
    }
  }, []);


  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };
  
  // This is to avoid hydration mismatch with localStorage access for WalletConnectButton or similar.
  if (!isClient) {
    return (
      <div className="flex justify-center items-center h-64">
        <Bot className="h-12 w-12 animate-pulse text-primary" />
        <p className="ml-4 text-xl text-muted-foreground">Loading your Hangar...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageTitle 
        title="My Mechas Hangar" 
        subtitle="Manage your collection of powerful Mecha Soul Bots. View details, manage NFTs, and prepare for battle."
        icon={<Bot size={36} />}
        actions={
            <Button asChild className="bg-primary hover:bg-primary/90">
                <Link href="/forge">
                    <PlusCircle className="mr-2 h-5 w-5" /> Forge New Mecha
                </Link>
            </Button>
        }
      />

      {myMechas.length === 0 ? (
        <Alert variant="default" className="border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Hangar Empty</AlertTitle>
          <AlertDescription>
            You don't have any Mechas yet. Visit the <Link href="/forge" className="font-semibold underline hover:text-accent-foreground">Mecha Forge</Link> to create your first bot!
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {myMechas.map((mecha) => (
            <MechaCard 
              key={mecha.id} 
              mecha={mecha} 
              onViewDetails={viewMechaDetails} 
            />
          ))}
        </div>
      )}

      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={(open) => {
            setIsSheetOpen(open);
            if (!open) {
              // Potentially refresh the list if mecha data (e.g., minted status) changed
              // For now, just close. A real app might refetch or update state.
              const updatedMecha = myMechas.find(m => m.id === selectedMecha.id);
              if (updatedMecha && updatedMecha.minted !== selectedMecha.minted) {
                 // This is a simplified update. A real app would handle state more robustly.
                 setMyMechas(prev => prev.map(m => m.id === selectedMecha.id ? {...m, minted: selectedMecha.minted} : m));
              }
            }
          }}
        />
      )}
    </div>
  );
}
