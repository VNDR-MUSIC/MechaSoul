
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
    description: "A colossal, heavily-armored sentinel, Brentwood's Guardian stands as an unbreachable fortress. Its gleaming white and cobalt blue chassis is adorned with gold trim, signifying its royal status. Towering in height, it features an advanced energy shield system capable of absorbing massive amounts of damage, and its primary weapon is a particle projection cannon integrated into its right arm. Its silhouette is broad and imposing, designed for ultimate defense and steadfast protection.",
    backstory: "Forged by Preston Johnson as a testament to his eldest son Brentwood's quiet strength, unwavering resolve, and protective nature. This Mecha embodies the spirit of a true guardian, destined to shield the innocent and uphold justice within the HyperForge Protocol.",
    designPhilosophy: "To stand as an unyielding bulwark against chaos, a beacon of hope and tactical superiority. Its design prioritizes defense and resilience above all else.",
    imageUrl: 'https://placehold.co/300x400.png', // data-ai-hint will be "guardian mecha"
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
    description: "Sleek and aerodynamic, Trenton's Titanwing resembles a formidable fighter jet fused with an agile humanoid form. Its primary colors are crimson red and gunmetal grey, with glowing orange energy conduits tracing its frame. It boasts large, variable-geometry wings for hypersonic flight and maneuverability, and is armed with twin plasma cannons and agile energy blades. Its silhouette is sharp and aggressive, built for speed and aerial dominance.",
    backstory: "Inspired by his son Trenton's bold ambition, sharp intellect, and love for speed, Preston Johnson created the Titanwing. It represents the drive to soar above challenges and command the battlefield with unmatched agility and precision.",
    designPhilosophy: "To rule the skies with unparalleled speed and surgical striking power. Its design emphasizes agility, aerial combat prowess, and rapid engagement.",
    imageUrl: 'https://placehold.co/300x400.png', // data-ai-hint will be "jet mecha"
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
    description: "Maxwell's Terraformer is a massive, quadrupedal Mecha built like an unstoppable siege engine. Its chassis is a rugged, earth-toned olive drab and metallic bronze, heavily armored and capable of traversing any terrain. It features a devastating shoulder-mounted railgun and multiple missile pods, designed for overwhelming firepower and battlefield reshaping capabilities. Its silhouette is low-slung and wide, emphasizing stability and raw destructive power.",
    backstory: "Reflecting his youngest son Maxwell's immense creative power, boundless energy, and unyielding determination, Preston Johnson forged the Terraformer. This Mecha is a symbol of the ability to reshape the world and overcome any obstacle through sheer force and ingenuity.",
    designPhilosophy: "To be an unstoppable force of nature, capable of altering the very ground it walks upon and delivering overwhelming offensive might.",
    imageUrl: 'https://placehold.co/300x400.png', // data-ai-hint will be "tank mecha"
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
    const processedFounderMechas = founderMechas.map(mecha => ({
      ...mecha,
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
        title="A Legacy Forged in Steel"
        subtitle="The Genesis of the HyperForge Protocol and the Creator's Tribute"
        icon={<Gift size={40} className="text-yellow-400" />}
      />

      <section className="prose prose-invert prose-lg max-w-4xl mx-auto text-muted-foreground">
        <p>
          The HyperForge Protocol was conceived by the visionary engineer, Dr. Preston Johnson, as more than just a battlefield—it was to be an crucible for innovation, a proving ground for warriors and their sentient Mecha Souls. He envisioned a future where human ingenuity and artificial consciousness could achieve unparalleled synergy. The constant battles within the Protocol are not born of malice, but of a relentless pursuit of perfection, a grand tournament where pilots and their Mechas evolve, adapt, and push the boundaries of possibility. Each clash of steel, each strategic maneuver, contributes to a vast dataset, fueling the evolution of Mecha technology itself.
        </p>
        <p>
          But beyond this grand vision, Preston held a deeply personal motivation. For his three sons, Brentwood, Trenton, and Maxwell, he poured his heart and soul into creating three unique Mechas, each a testament to their individual spirits and strengths. These "Founder's Legacy" Mechas are not merely powerful machines; they are symbols of a father's love and his hopes for their future. They stand as the pinnacle of Mecha design within the HyperForge, their power and sophistication unmatched, a lasting tribute from a creator to his lineage.
        </p>
      </section>


      <div className="text-center max-w-3xl mx-auto mt-10">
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
         <p className="text-lg text-muted-foreground font-semibold">(Dr. Preston Johnson)</p>
      </div>

      {legacyMechas.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {legacyMechas.map((mecha) => (
            <MechaCard
              key={mecha.id}
              mecha={mecha}
              onViewDetails={viewMechaDetails}
              className="border-2 border-yellow-400/50 shadow-yellow-400/20 hover:shadow-yellow-400/40"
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
        <p>These Founder's Legacy Mechas are unique, one-of-a-kind creations, symbolizing an enduring bond and limitless potential within the HyperForge Protocol.</p>
      </div>
    </div>
  );
}

    