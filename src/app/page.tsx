
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useTransition } from 'react'; // Added useTransition
import type { Mecha } from '@/lib/types';
import { initialMockMechas, mockLeaderboardData, mockPilots } from '@/lib/mockData';
import { MechaCard } from '@/components/game/MechaCard';
import { PilotDetailsSheet } from '@/components/game/PilotDetailsSheet';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { TopLeaderboardCard } from '@/components/game/TopLeaderboardCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Gamepad2, Trophy, QrCode, Zap, Users, Bot, UserCircle, Loader2, Volume2 } from 'lucide-react';
import type { Pilot, PilotVoiceLinesOutput } from '@/lib/types';
import { generatePilotVoiceLines as callGeneratePilotVoiceLinesServerAction } from '@/lib/actions';
import { useToast } from "@/hooks/use-toast";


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
  const [showcasedMecha, setShowcasedMecha] = useState<Mecha | null>(null);
  const [horizontalScrollMechas, setHorizontalScrollMechas] = useState<Mecha[]>([]);
  const [selectedMechaForSheet, setSelectedMechaForSheet] = useState<Mecha | null>(null);
  const [isMechaSheetOpen, setIsMechaSheetOpen] = useState(false);
  
  const [featuredPilot, setFeaturedPilot] = useState<Pilot | null>(null);
  const [selectedPilotForSheet, setSelectedPilotForSheet] = useState<Pilot | null>(null);
  const [isPilotSheetOpen, setIsPilotSheetOpen] = useState(false);
  const [isLoadingFeaturedPilotVoices, startFeaturedPilotVoicesTransition] = useTransition(); // Changed from useState to useTransition
  const { toast } = useToast();

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Load Mechas
    let forgedMechaFromStorage: Mecha | null = null;
    const storedForgedMechaRaw = localStorage.getItem('lastForgedMecha');
    if (storedForgedMechaRaw) {
      try {
        forgedMechaFromStorage = JSON.parse(storedForgedMechaRaw) as Mecha;
        if (forgedMechaFromStorage) {
          // Ensure QR code URL is correctly formatted
           if (!forgedMechaFromStorage.qrCodeUrl || !forgedMechaFromStorage.qrCodeUrl.includes('MechaProfile::')) {
              forgedMechaFromStorage.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${forgedMechaFromStorage.id}`;
           }
        }
      } catch (e) {
        console.error("Error parsing forged mecha from localStorage on homepage", e);
        forgedMechaFromStorage = null;
      }
    }

    let mainDisplayMecha: Mecha | null = null;
    const mockCandidates = initialMockMechas.filter(m => m.rarity !== "Founder's Legacy");

    if (forgedMechaFromStorage) {
      mainDisplayMecha = forgedMechaFromStorage;
    } else if (mockCandidates.length > 0) {
      mainDisplayMecha = mockCandidates[0]; // Fallback to first mock if no user-forged
    }
    setShowcasedMecha(mainDisplayMecha);

    const othersForHorizontalScroll: Mecha[] = [];
    mockCandidates.forEach(mc => {
      if (mainDisplayMecha && mc.id === mainDisplayMecha.id) return; // Don't duplicate the main showcased mecha
      if (othersForHorizontalScroll.length < 6) { // Show up to 6 other mechas
        othersForHorizontalScroll.push(mc);
      }
    });
    setHorizontalScrollMechas(othersForHorizontalScroll);

    // Load Featured Pilot
    if (mockPilots.length > 0) {
      const randomIndex = Math.floor(Math.random() * mockPilots.length);
      setFeaturedPilot(mockPilots[randomIndex]);
    }

  }, [isClient]);

  const viewMechaDetailsOnPage = (mecha: Mecha) => {
    setSelectedMechaForSheet(mecha);
    setIsMechaSheetOpen(true);
  };

  const handleMechaSheetOpenChange = (open: boolean) => {
    setIsMechaSheetOpen(open);
    if (!open) {
        setSelectedMechaForSheet(null);
    }
  };

  const viewPilotDetailsOnPage = (pilot: Pilot) => {
    setSelectedPilotForSheet(pilot);
    setIsPilotSheetOpen(true);
  };

  const handlePilotSheetOpenChange = (open: boolean) => {
    setIsPilotSheetOpen(open);
    if (!open) {
      if (selectedPilotForSheet && featuredPilot && selectedPilotForSheet.id === featuredPilot.id && selectedPilotForSheet.voiceLines) {
        setFeaturedPilot(selectedPilotForSheet); // Ensure featured pilot is updated if voice lines were generated in sheet
      }
      setSelectedPilotForSheet(null);
    }
  };

  const handleGenerateFeaturedPilotVoices = async () => {
    if (!selectedPilotForSheet) return;
    startFeaturedPilotVoicesTransition(async () => {
      try {
        const result = await callGeneratePilotVoiceLinesServerAction({
          pilotName: selectedPilotForSheet.name,
          pilotSpecies: selectedPilotForSheet.species,
          pilotDescription: selectedPilotForSheet.backstory || "A skilled pilot.",
        });
        const updatedPilot = { ...selectedPilotForSheet, voiceLines: result };
        setSelectedPilotForSheet(updatedPilot); 
        if (featuredPilot && featuredPilot.id === updatedPilot.id) {
           setFeaturedPilot(updatedPilot); 
        }
        toast({ title: "Pilot Voice Profile Generated!", description: `${selectedPilotForSheet.name} is ready to communicate!` });
      } catch (error) {
        toast({ variant: "destructive", title: "Error Generating Pilot Voices", description: (error as Error).message });
      }
    });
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
      
      <section className="w-full max-w-7xl mx-auto pt-12 animate-slideUp animation-delay-450">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-12 flex items-center justify-center">
          <Bot className="mr-3 h-8 w-8 text-primary" /> Showcase Mechas
        </h3>
        {isClient && (showcasedMecha || horizontalScrollMechas.length > 0) ? (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Left: Main Showcased Mecha */}
            {showcasedMecha && (
              <div className="lg:min-w-[380px] lg:w-[35%] w-full mx-auto lg:mx-0 flex-shrink-0 p-3 rounded-xl border-4 border-primary/50 shadow-2xl shadow-primary/30 bg-card/50 backdrop-blur-sm transform hover:scale-[1.01] transition-transform duration-300">
                <MechaCard
                  mecha={showcasedMecha}
                  onViewDetails={viewMechaDetailsOnPage}
                  className="w-full h-full" 
                />
              </div>
            )}

            {/* Right: Horizontal scroll of other Mechas */}
            {horizontalScrollMechas.length > 0 && (
              <div className="flex-grow min-w-0 w-full lg:max-w-none">
                <h4 className="font-headline text-xl md:text-2xl font-semibold mb-4 text-center lg:text-left">
                  Explore More Forges
                </h4>
                <div className="flex space-x-4 overflow-x-auto pb-4 pt-2 scrollbar-thin scrollbar-thumb-primary/40 scrollbar-track-transparent scrollbar-thumb-rounded-full">
                  {horizontalScrollMechas.map((mecha) => (
                    <MechaCard
                      key={mecha.id}
                      mecha={mecha}
                      onViewDetails={viewMechaDetailsOnPage}
                      className="w-[280px] sm:w-[300px] flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : isClient ? (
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
        ) : null}
         <div className="mt-12 text-center">
          <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground">
              <Link href="/my-mechas">View My Hangar <Users className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>
      
      {isClient && featuredPilot && (
         <section className="w-full max-w-md mx-auto pt-12 animate-slideUp animation-delay-400">
            <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-8 flex items-center justify-center">
                <UserCircle className="mr-3 h-8 w-8 text-accent" /> Featured Pilot
            </h3>
            <Card className="bg-card/80 backdrop-blur-sm p-4 space-y-3 shadow-lg hover:shadow-accent/20 transition-shadow">
                <CardHeader className="p-0 items-center">
                   {featuredPilot.avatarUrl && (
                    <div className="aspect-[3/4] relative rounded-md overflow-hidden mb-3 w-full max-w-[250px] mx-auto">
                      <Image
                        src={featuredPilot.avatarUrl}
                        alt={featuredPilot.name}
                        layout="fill"
                        objectFit="cover"
                        data-ai-hint={`${featuredPilot.species.toLowerCase()} pilot GITS anime`}
                      />
                    </div>
                  )}
                  <CardTitle className="font-headline text-xl truncate text-accent">
                    {featuredPilot.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    {featuredPilot.species} {featuredPilot.pronouns ? `- ${featuredPilot.pronouns}` : ''}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-0 space-y-2">
                  <p className="text-xs text-muted-foreground/90 italic line-clamp-2">
                    Trait: {featuredPilot.pilotTrait}
                  </p>
                  <div className="flex flex-col space-y-2 pt-2 border-t border-border/50 mt-2">
                    <Button variant="outline" size="sm" onClick={() => viewPilotDetailsOnPage(featuredPilot)} className="w-full text-xs py-2 h-auto">
                        View Full Details
                    </Button>
                  </div>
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

      {selectedMechaForSheet && isMechaSheetOpen && (
        <MechaDetailsSheet
          mecha={selectedMechaForSheet}
          isOpen={isMechaSheetOpen}
          onOpenChange={handleMechaSheetOpenChange}
        />
      )}

      {selectedPilotForSheet && isPilotSheetOpen && ( 
        <PilotDetailsSheet
          pilot={selectedPilotForSheet}
          isOpen={isPilotSheetOpen}
          onOpenChange={handlePilotSheetOpenChange}
          onGenerateVoiceLines={handleGenerateFeaturedPilotVoices} 
          isLoadingVoiceLines={isLoadingFeaturedPilotVoices} 
        />
      )}
    </div>
  );
}

    