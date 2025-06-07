
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import type { Mecha } from '@/lib/types';
import { initialMockMechas, mockLeaderboardData } from '@/lib/mockData';
import { MechaCard } from '@/components/game/MechaCard';
import { TopLeaderboardCard } from '@/components/game/TopLeaderboardCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Gamepad2, Trophy, QrCode, Zap, Users, Bot } from 'lucide-react';

const features = [
  {
    icon: <Sparkles className="h-8 w-8 text-accent" />,
    title: 'Mecha Forge',
    description: 'Generate unique Mecha Bots with AI or custom design your ultimate warrior.',
    link: '/forge',
  },
  {
    icon: <QrCode className="h-8 w-8 text-accent" />,
    title: 'QR Battle Engine',
    description: 'Scan Mechas to view profiles, initiate battles, and unlock exclusive content.',
    link: '/battle',
  },
  {
    icon: <Trophy className="h-8 w-8 text-accent" />,
    title: 'Championship System',
    description: 'Climb the ranks on the live Championship Board and win legendary prizes.',
    link: '/championship',
  },
  {
    icon: <Zap className="h-8 w-8 text-accent" />,
    title: 'NFT Minting',
    description: 'Optionally mint your Mechas as NFTs for true ownership and market trading.',
    link: '/my-mechas',
  },
];

export default function HomePage() {
  const [recentMechas, setRecentMechas] = useState<Mecha[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const loadRecentMechas = () => {
      const displayMechas: Mecha[] = [];
      const maxDisplayCount = 3; // Show up to 3 mechas
      const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');
      let forgedMechaFromStorage: Mecha | null = null;

      if (storedForgedMechaRaw) {
        try {
          forgedMechaFromStorage = JSON.parse(storedForgedMechaRaw) as Mecha;
          if (forgedMechaFromStorage) {
            forgedMechaFromStorage.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forgedMechaFromStorage.id}`;
            displayMechas.push(forgedMechaFromStorage);
          }
        } catch (e) {
          console.error("Error parsing forged mecha from localStorage on homepage", e);
          forgedMechaFromStorage = null;
        }
      }

      // Add a few distinct mock mechas (non-Founder's Legacy) if space allows
      const mockMechasToConsider = initialMockMechas.filter(
          (m) => m.rarity !== "Founder's Legacy"
      );

      for (const mockMecha of mockMechasToConsider) {
          if (displayMechas.length >= maxDisplayCount) break;
          // Ensure it's not the one we already added from localStorage and not already in displayMechas
          if ((!forgedMechaFromStorage || mockMecha.id !== forgedMechaFromStorage.id) && 
              !displayMechas.find(m => m.id === mockMecha.id)) {
              displayMechas.push(mockMecha);
          }
      }
      
      setRecentMechas(displayMechas);
    };

    if (isClient) {
      loadRecentMechas();
    }
  }, [isClient]);

  const viewMechaDetails = (mecha: Mecha) => {
    // For homepage, clicking card might navigate or open a modal
    // For now, we'll just log it, actual navigation can be added if needed
    console.log("View details for:", mecha.name);
    // Example navigation: router.push(`/mechas/${mecha.id}`);
    // Needs `useRouter` from `next/navigation`
  };


  return (
    <div className="flex flex-col items-center text-center space-y-12 py-8 md:py-16">
      <section className="w-full max-w-4xl mx-auto animate-fadeIn">
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          MECHA SOUL
        </h1>
        <h2 className="font-headline text-3xl md:text-5xl font-semibold mt-2 text-primary">
          HyperForge Protocol
        </h2>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Build. Battle. Ascend. Dive into the next evolution of collectible battle games. Forge your destiny with AI-powered Mechas, blockchain ownership, and immersive gameplay.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
            <Link href="/forge">Forge Your Mecha <Sparkles className="ml-2 h-5 w-5" /></Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
            <Link href="/championship">View Rankings <Trophy className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>
      
      {isClient && recentMechas.length > 0 && (
        <section className="w-full max-w-7xl mx-auto pt-12 animate-slideUp animation-delay-450">
          <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-12 flex items-center justify-center">
            <Bot className="mr-3 h-8 w-8 text-primary" /> Showcase Mechas
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
            {recentMechas.map((mecha) => (
              <MechaCard 
                key={mecha.id} 
                mecha={mecha} 
                onViewDetails={viewMechaDetails}
                className="h-full" 
              />
            ))}
          </div>
           <div className="mt-12 text-center">
            <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
                <Link href="/my-mechas">View My Hangar <Users className="ml-2 h-5 w-5" /></Link>
            </Button>
          </div>
        </section>
      )}
      
      {isClient && !recentMechas.length && (
         <section className="w-full max-w-4xl mx-auto pt-12 animate-slideUp animation-delay-450">
            <Card className="bg-card/70 backdrop-blur-md">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl flex items-center justify-center">
                        <Bot className="mr-3 h-8 w-8 text-primary" /> Your Hangar Awaits
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-muted-foreground mb-4">
                        No Mechas forged yet. Head to the Forge to create your first warrior!
                    </p>
                    <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                        <Link href="/forge">Go to Forge <Sparkles className="ml-2 h-5 w-5" /></Link>
                    </Button>
                </CardContent>
            </Card>
        </section>
      )}


      {isClient && mockLeaderboardData.length > 0 && (
         <section className="w-full max-w-4xl mx-auto pt-12 animate-slideUp animation-delay-500">
           <TopLeaderboardCard entries={mockLeaderboardData.slice(0,3)} />
         </section>
      )}


      <section className="w-full max-w-6xl mx-auto pt-12 animate-slideUp animation-delay-600">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-12">Core Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="bg-card/80 backdrop-blur-sm hover:shadow-accent/20 hover:shadow-lg transition-shadow duration-300 flex flex-col">
              <CardHeader className="items-center">
                {feature.icon}
                <CardTitle className="mt-4 text-2xl font-headline">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <CardDescription className="text-muted-foreground text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
              <div className="p-6 pt-0">
                <Button asChild variant="link" className="text-accent p-0 h-auto">
                  <Link href={feature.link}>Learn More &rarr;</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="w-full max-w-4xl mx-auto py-16 animate-fadeIn animation-delay-900">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-6">Join the Revolution</h3>
        <p className="text-lg text-muted-foreground mb-8">
          Connect your wallet, start forging your Mecha army, and prepare for epic battles. The HyperForge Protocol awaits your command.
        </p>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
          <Link href="/forge">Get Started Now</Link>
        </Button>
      </section>
    </div>
  );
}

