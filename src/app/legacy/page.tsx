
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import type { Mecha } from '@/lib/types';
import { Gift, Heart, Info, Users, Award, Sparkles, History } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder'; // Import placeholder

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 350; // Slightly increased for prestige
    default: return 50;
  }
};

const founderMechasData: Omit<Mecha, 'imageUrl' | 'qrCodeUrl'>[] = [
  {
    id: 'LEGACY-BRENTWOOD-001',
    name: "Brentwood's Aegis Prime", // Renamed slightly for gravitas
    coreClass: 'Royal Vanguard', // Class emphasizing his role
    rarity: "Founder's Legacy",
    description: "A colossal, heavily-armored sentinel, Brentwood's Aegis Prime stands as an unbreachable fortress. Its gleaming white and cobalt blue chassis is adorned with gold trim, signifying its champion status. Towering in height, it features an advanced energy shield system capable of absorbing massive amounts of damage, and its primary weapon is a particle projection cannon integrated into its right arm. Its silhouette is broad and imposing, designed for ultimate defense and steadfast protection – the final bastion of the HyperForge Arena.",
    backstory: "The first of the Johnson brothers' masterpieces, Aegis Prime is piloted by the eldest, Brentwood. It embodies his quiet strength, unwavering resolve, and protective nature. This Mecha is the ultimate defender, a testament to Brentwood's dedication to fair play and the integrity of the Tournament.",
    designPhilosophy: "To stand as an unyielding bulwark against all challengers, a beacon of tactical superiority and the ultimate test of a contender's might. Its design prioritizes defense and resilience above all else.",
    stats: { power: 85, armor: 100, speed: 60, syncRate: 90, luck: 70 },
    marketValue: getInitialMarketValueByRarity("Founder's Legacy"),
    battleHistory: [],
  },
  {
    id: 'LEGACY-TRENTON-002',
    name: "Trenton's Sky Emperor", // Renamed for more dramatic flair
    coreClass: 'Celestial Striker', // Class for aerial dominance
    rarity: "Founder's Legacy",
    description: "Sleek and hyper-aerodynamic, Trenton's Sky Emperor resembles a formidable fighter jet fused with an agile humanoid form, a god of the digital skies. Its primary colors are crimson red and gunmetal grey, with glowing orange energy conduits tracing its frame. It boasts large, variable-geometry wings for hypersonic flight and impossible maneuverability, and is armed with twin plasma cannons and razor-sharp energy blades. Its silhouette is sharp and aggressive, built for speed and absolute aerial dominance.",
    backstory: "Piloted by the ambitious Trenton Johnson, the Sky Emperor is a marvel of speed and precision. It reflects Trenton's bold vision, sharp intellect, and love for high-octane competition. This Mecha is designed to outmaneuver and overwhelm, a symbol of Trenton's relentless pursuit of excellence.",
    designPhilosophy: "To rule the skies with unparalleled speed and surgical striking power. Its design emphasizes agility, aerial combat prowess, and rapid, decisive engagement – a true challenge for aspiring aces.",
    stats: { power: 90, armor: 75, speed: 100, syncRate: 85, luck: 65 },
    marketValue: getInitialMarketValueByRarity("Founder's Legacy"),
    battleHistory: [],
  },
  {
    id: 'LEGACY-MAXWELL-003',
    name: "Maxwell's World Breaker", // More impactful name
    coreClass: 'Apex Juggernaut', // Class for overwhelming power
    rarity: "Founder's Legacy",
    description: "Maxwell's World Breaker is a massive, quadrupedal Mecha built like an unstoppable siege engine, a force of nature barely contained. Its chassis is a rugged, earth-toned olive drab and metallic bronze, heavily armored and capable of traversing any terrain. It features a devastating shoulder-mounted railgun, seismic shockwave emitters, and multiple missile pods, designed for overwhelming firepower and battlefield reshaping capabilities. Its silhouette is low-slung and wide, emphasizing stability and raw, untamed destructive power.",
    backstory: "The youngest Johnson, Maxwell, pilots the World Breaker, a Mecha that mirrors his immense creative power, boundless energy, and unyielding determination. It's a symbol of raw potential and the ability to overcome any obstacle through sheer force of will and ingenuity. Few can withstand its onslaught.",
    designPhilosophy: "To be an unstoppable force of nature, capable of altering the very ground it walks upon and delivering overwhelming offensive might. A true test of endurance and power for any challenger.",
    stats: { power: 100, armor: 95, speed: 50, syncRate: 80, luck: 75 },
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
    const processedFounderMechas = founderMechasData.map(mechaData => ({
      ...mechaData,
      imageUrl: null, // Explicitly set to null to trigger placeholder
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaData.id}`,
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
        title="The HyperForge Legacy: Tournament of Champions"
        subtitle="Where legends are forged, and the sons of a visionary challenge the world."
        icon={<Award size={40} className="text-yellow-400" />}
      />

      <section className="prose prose-invert prose-lg max-w-5xl mx-auto text-muted-foreground space-y-6">
        <p className="text-2xl font-headline text-primary italic text-center">
          "In the heart of the digital frontier, where circuits hummed with untold potential, a new era of competition was born..."
        </p>
        
        <p>
          The year is 2242. The world throngs to the electrifying spectacle of the <strong className="text-foreground">HyperForge Grand Tournament</strong> – the ultimate proving ground for Mecha pilots and their sentient Soul Bots. This isn't a war; it's the pinnacle of sport, a dazzling display of skill, strategy, and bleeding-edge technology. And at its heart stand three figures, the architects of this grand arena: <strong className="text-primary">Brentwood, Trenton, and Maxwell Johnson</strong>.
        </p>

        <div className="border-l-4 border-accent pl-6 py-2 my-8 bg-card/50 backdrop-blur-sm rounded-r-lg">
          <h3 className="font-headline text-2xl text-accent flex items-center gap-2"><History className="h-7 w-7"/>Echoes of Childhood: The First Sparks</h3>
          <p className="mt-2">
            Their story began decades earlier, not in gleaming stadiums, but in the cluttered workshop of their father, the visionary Dr. Preston Johnson. As children, the brothers were inseparable, their young minds captivated by the nascent field of Mecha-robotics. Dr. Johnson, a titan of innovation, nurtured their passion, guiding their small hands as they pieced together their first rudimentary battle bots. Scrap metal became chassis, old processors sparked into rudimentary consciousness, and kitchen tables transformed into miniature arenas. These were more than toys; they were the seeds of a global phenomenon.
          </p>
          <p className="mt-2">
            What started as playful rivalries between brothers, fueled by youthful exuberance and a shared dream, slowly evolved. The designs grew more complex, the AI more sophisticated. Dr. Johnson saw in their passion not just a hobby, but the future of human-machine synergy. He provided the tools, the knowledge, and the unwavering belief that their "games" could one day change the world.
          </p>
        </div>

        <div>
          <h3 className="font-headline text-2xl text-primary flex items-center gap-2"><Sparkles className="h-7 w-7"/>The Tournament Forged: A New Horizon</h3>
          <p className="mt-2">
            Years passed. The brothers, now men, carried their father's legacy and their shared childhood dream forward. They envisioned a global stage, a tournament that would push the boundaries of Mecha piloting and design, a place where skill, innovation, and spirit would be the ultimate currency. Thus, the HyperForge Grand Tournament was born – a self-sustaining ecosystem where pilots from every corner of the globe could test their mettle, innovate, and etch their names into legend.
          </p>
          <p className="mt-2">
            The constant "battles" within the HyperForge are not driven by animosity, but by an unyielding quest for greatness. It's a relentless pursuit of perfection, a dance of steel and strategy where pilots and their Mechas evolve, adapt, and redefine what's possible. Each clash, each maneuver, contributes to a living archive, fueling the next generation of Mecha technology and pilot training.
          </p>
        </div>

        <div className="text-center py-8 my-8 bg-card/30 backdrop-blur-sm rounded-lg shadow-xl">
          <Users size={48} className="text-primary mx-auto mb-4 animate-pulse" />
          <h2 className="font-headline text-3xl font-semibold mb-2 text-primary">The Champions' Throne: The Founder's Legacy Mechas</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            At the apex of the HyperForge Tournament stand Brentwood, Trenton, and Maxwell, each piloting a Mecha of unparalleled power and sophistication – the "Founder's Legacy" series. These are not merely machines; they are extensions of their creators' souls, the benchmarks against which all aspirants are measured. To face a Johnson is to challenge a legend. To defeat one... is to become one.
          </p>
        </div>
      </section>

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
            The Founder's Legacy Mechas, piloted by the Johnson brothers, are awakening...
          </AlertDescription>
        </Alert>
      )}
      
      <section className="prose prose-invert prose-lg max-w-4xl mx-auto text-muted-foreground space-y-6 mt-16">
        <div className="border-t-2 border-primary pt-8 text-center">
            <h3 className="font-headline text-2xl text-primary flex items-center gap-2 justify-center"><Gift className="h-7 w-7"/>A Father's Pride</h3>
            <p className="mt-4 text-xl text-foreground leading-relaxed italic">
            "To my sons, <span className="font-bold text-primary">Brentwood</span>, <span className="font-bold text-primary">Trenton</span>, and <span className="font-bold text-primary">Maxwell</span>,"
            </p>
            <p className="mt-2 text-lg text-muted-foreground leading-relaxed">
            "Watching you transform childhood dreams into this grand spectacle fills me with immeasurable pride. These Mechas, born from your passion and my guidance, are more than steel and code; they are symbols of your unique spirits. May your tournament inspire countless others to reach for greatness, to innovate with courage, and to lead with heart. Your legacy is not just in these machines, but in the community you build and the dreams you ignite."
            </p>
            <p className="mt-6 text-xl text-foreground flex items-center justify-center">
            With enduring love, Dad 
            <Heart className="ml-2 h-6 w-6 text-red-500 fill-red-500" />
            </p>
            <p className="text-lg text-muted-foreground font-semibold">(Dr. Preston Johnson, In Memoriam)</p>
        </div>
      </section>
      
      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}

      <div className="text-center mt-16 text-sm text-muted-foreground">
        <p>The HyperForge Grand Tournament awaits your challenge. Do you have what it takes to claim a legacy?</p>
      </div>
    </div>
  );
}

    