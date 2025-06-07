
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import type { Mecha } from '@/lib/types';
import { Gift, Heart, Info } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const founderMechas: Mecha[] = [
  {
    id: 'LEGACY-BRENTWOOD-001',
    name: "Brentwood's Guardian",
    coreClass: 'Aegis Sentinel',
    rarity: "Founder's Legacy",
    description: "A steadfast protector, Brentwood's Guardian embodies resilience and unwavering defense. Its advanced shield systems and tactical AI make it an unbreachable fortress on the battlefield, inspired by a spirit of quiet strength.",
    backstory: "Forged as a symbol of enduring protection and keen intellect, this Mecha is a testament to strategic thinking and resilience.",
    designPhilosophy: "To stand firm against any tide, a beacon of safety and tactical superiority.",
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::LEGACY-BRENTWOOD-001`,
    stats: { power: 80, armor: 100, speed: 60, syncRate: 85, luck: 70 },
    marketValue: getInitialMarketValueByRarity("Founder's Legacy"),
    battleHistory: [],
  },
  {
    id: 'LEGACY-TRENTON-002',
    name: "Trenton's Titanwing",
    coreClass: 'Sky-Lord Corsair',
    rarity: "Founder's Legacy",
    description: "Resembling a formidable armored jet, Trenton's Titanwing dominates the skies. It combines hypersonic speed with devastating aerial weaponry, embodying bold ambition and a spirit that soars above challenges.",
    backstory: "Crafted to represent boundless ambition and aerial supremacy, this Mecha is a symbol of reaching new heights and commanding presence.",
    designPhilosophy: "To command the skies and strike with unmatched precision and speed.",
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::LEGACY-TRENTON-002`,
    stats: { power: 90, armor: 75, speed: 95, syncRate: 80, luck: 65 },
    marketValue: getInitialMarketValueByRarity("Founder's Legacy"),
    battleHistory: [],
  },
  {
    id: 'LEGACY-MAXWELL-003',
    name: "Maxwell's Terraformer",
    coreClass: 'Juggernaut Behemoth',
    rarity: "Founder's Legacy",
    description: "A colossal Mecha built like an unstoppable siege tank, Maxwell's Terraformer is a force of nature. Its earth-shattering cannons and immense durability reflect a creative power that can reshape any landscape.",
    backstory: "Designed to symbolize immense creative power and unstoppable force, this Mecha can reshape battlefields and overcome any obstacle.",
    designPhilosophy: "To be an unstoppable force of creation and raw power, overcoming all opposition.",
    imageUrl: 'https://placehold.co/300x400.png',
    qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::LEGACY-MAXWELL-003`,
    stats: { power: 95, armor: 95, speed: 50, syncRate: 75, luck: 75 },
    marketValue: getInitialMarketValueByRarity("Founder's Legacy"),
    battleHistory: [],
  },
];


export default function LegacyPage() {
  const router = useRouter();
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [legacyMechas, setLegacyMechas] = useState<Mecha[]>([]);

  useEffect(() => {
    // Directly use the hardcoded founderMechas
     const processedFounderMechas = founderMechas.map(mecha => ({
      ...mecha,
      // Add data-ai-hint based on their design
      imageUrl: mecha.id === 'LEGACY-BRENTWOOD-001' ? 'https://placehold.co/300x400.png' : 
                mecha.id === 'LEGACY-TRENTON-002' ? 'https://placehold.co/300x400.png' : 
                'https://placehold.co/300x400.png', // Default for Maxwell or others
      // dataAiHint attribute will be added in MechaCard component
    }));
    setLegacyMechas(processedFounderMechas);
  }, []);


  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (open: boolean) => {
    setIsSheetOpen(open);
    if (!open) {
      setSelectedMecha(null);
    }
  };


  return (
    <div className="space-y-12">
      <PageTitle
        title="A Legacy Forged"
        subtitle="A special tribute from a father to his sons."
        icon={<Gift size={40} className="text-yellow-400" />}
      />

      <div className="text-center max-w-3xl mx-auto">
        <p className="text-xl text-foreground leading-relaxed">
          To my sons, <span className="font-bold text-primary">Brentwood</span>, <span className="font-bold text-primary">Trenton</span>, and <span className="font-bold text-primary">Maxwell</span>,
        </p>
        <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
          Your potential is limitless, much like these Mechas forged in your honor. Each one represents a unique strength I see in you. May they serve as a constant reminder of your power, your creativity, and the incredible journeys that lie ahead. Build, innovate, and lead with courage and heart.
        </p>
        <p className="mt-6 text-xl text-foreground flex items-center justify-center">
          With all my love, Dad 
          <Heart className="ml-2 h-6 w-6 text-red-500 fill-red-500" />
        </p>
        <p className="text-lg text-muted-foreground font-semibold">(Preston Johnson)</p>
      </div>

      {legacyMechas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {legacyMechas.map((mecha) => (
            <MechaCard
              key={mecha.id}
              mecha={mecha}
              onViewDetails={viewMechaDetails}
              className="border-2 border-yellow-400/50 shadow-yellow-400/20 hover:shadow-yellow-400/40"
              // Pass specific hints for legacy mechas to MechaCard
              // MechaCard will handle applying the data-ai-hint to its Image component
            />
          ))}
        </div>
      ) : (
         <Alert variant="default" className="mt-12 border-accent/30 bg-accent/10">
          <Info className="h-5 w-5 text-accent" />
          <AlertTitle className="text-accent">Loading Legacy Mechas...</AlertTitle>
          <AlertDescription>
            The Founder's Legacy Mechas are special pre-defined units. They should appear shortly.
          </AlertDescription>
        </Alert>
      )}
      
      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}

      <div className="text-center mt-16 text-sm text-muted-foreground">
        <p>These Founder's Legacy Mechas are unique, one-of-a-kind creations, symbolizing an enduring bond and limitless potential.</p>
      </div>
    </div>
  );
}
