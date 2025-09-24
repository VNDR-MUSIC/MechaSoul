
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MechaCard } from '@/components/game/MechaCard';
import { Theater, Users, Sparkles, Briefcase, Drama, Clapperboard } from 'lucide-react';
import type { Mecha } from '@/lib/types';
import { useState, useEffect } from 'react';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';

const getInitialMarketValueByRarity = (rarity?: Mecha['rarity']): number => {
  if (!rarity) return 50;
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 350; 
    default: return 50;
  }
};

const founderMechasRawData: Array<Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'createdAt' | 'updatedAt' | 'pilot' | 'pilotId' | 'minted' | 'owner' | 'userId' | 'voiceLines' | 'battleHistory' | 'marketValue'>> = [
  {
    id: 'LEGACY-BRENTWOOD-001',
    name: "Brentwood's Aegis Prime", 
    coreClass: 'Royal Vanguard', 
    rarity: "Founder's Legacy",
    description: "A colossal, heavily-armored sentinel, Brentwood's Aegis Prime stands as an unbreachable fortress. Its gleaming white and cobalt blue chassis is adorned with gold trim, signifying its champion status. Towering in height, it features an advanced energy shield system capable of absorbing massive amounts of damage, and its primary weapon is a particle projection cannon integrated into its right arm.",
    backstory: "The first of the Johnson brothers' masterpieces, Aegis Prime is piloted by the eldest, Brentwood. It embodies his quiet strength, unwavering resolve, and protective nature. This Mecha is the ultimate defender, a testament to Brentwood's dedication to fair play and the integrity of the Tournament.",
    designPhilosophy: "To stand as an unyielding bulwark against all challengers, a beacon of tactical superiority and the ultimate test of a contender's might.",
    stats: { power: 85, armor: 100, speed: 60, syncRate: 90, luck: 70 },
  },
  {
    id: 'LEGACY-TRENTON-002',
    name: "Trenton's Sky Emperor", 
    coreClass: 'Celestial Striker', 
    rarity: "Founder's Legacy",
    description: "Sleek and hyper-aerodynamic, Trenton's Sky Emperor resembles a formidable fighter jet fused with an agile humanoid form. Its primary colors are crimson red and gunmetal grey, with glowing orange energy conduits tracing its frame. It boasts large, variable-geometry wings for hypersonic flight and is armed with twin plasma cannons and razor-sharp energy blades.",
    backstory: "Piloted by the ambitious Trenton Johnson, the Sky Emperor is a marvel of speed and precision. It reflects Trenton's bold vision, sharp intellect, and love for high-octane competition. This Mecha is designed to outmaneuver and overwhelm, a symbol of Trenton's relentless pursuit of excellence.",
    designPhilosophy: "To rule the skies with unparalleled speed and surgical striking power. Its design emphasizes agility and rapid, decisive engagement.",
    stats: { power: 90, armor: 75, speed: 100, syncRate: 85, luck: 65 },
  },
  {
    id: 'LEGACY-MAXWELL-003',
    name: "Maxwell's World Breaker", 
    coreClass: 'Apex Juggernaut', 
    rarity: "Founder's Legacy",
    description: "Maxwell's World Breaker is a massive, quadrupedal Mecha built like an unstoppable siege engine. Its chassis is a rugged, earth-toned olive drab and metallic bronze, heavily armored and capable of traversing any terrain. It features a devastating shoulder-mounted railgun, seismic shockwave emitters, and multiple missile pods.",
    backstory: "The youngest Johnson, Maxwell, pilots the World Breaker, a Mecha that mirrors his immense creative power and unyielding determination. It's a symbol of raw potential and the ability to overcome any obstacle through sheer force of will and ingenuity.",
    designPhilosophy: "To be an unstoppable force of nature, capable of altering the very ground it walks upon and delivering overwhelming offensive might.",
    stats: { power: 100, armor: 95, speed: 50, syncRate: 80, luck: 75 },
  },
];


export default function WebSeriesPage() {
    const [legacyMechas, setLegacyMechas] = useState<Mecha[]>([]);
    const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
    const [isSheetOpen, setIsSheetOpen] = useState(false);

    useEffect(() => {
        const now = new Date().toISOString();
        const processedMechas: Mecha[] = founderMechasRawData.map(mechaData => ({
          ...mechaData,
          imageUrl: null, 
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaData.id}`,
          marketValue: getInitialMarketValueByRarity(mechaData.rarity),
          battleHistory: [],
          pilotId: null,
          pilot: null,
          minted: true,
          owner: "Johnson Family Legacy",
          userId: null, 
          voiceLines: undefined, 
          createdAt: now,
          updatedAt: now,
        }));
        setLegacyMechas(processedMechas);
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
        title="MechaSoul: The Animated Series"
        subtitle="In a neon-drenched future where corporate wars are fought in a global Mecha tournament, a gifted pilot must rise through the ranks to challenge three unbeatable champions."
        icon={<Theater size={40} className="text-primary" />}
      />

       <Card className="bg-card/70 backdrop-blur-md text-center">
            <CardHeader>
                <CardTitle className="font-headline text-4xl text-accent animate-pulse">COMING SOON</CardTitle>
            </CardHeader>
        </Card>

      <section className="prose prose-invert prose-lg max-w-5xl mx-auto text-muted-foreground space-y-6">
        <p className="text-2xl font-headline text-primary italic text-center">
          "The HyperForge Tournament isn't just a game... it's a crucible."
        </p>
        
        <div>
          <h3 className="font-headline text-2xl text-primary flex items-center gap-2"><Sparkles className="h-7 w-7"/>The World of 2242</h3>
          <p className="mt-2">
            In the metropolis of Neo-Kyoto, the HyperForge Grand Tournament electrifies the globe. It is the zenith of Mecha piloting, a dazzling spectacle of strategy and sentient Soul Bots. But beneath the roar of the crowds, a complex drama unfolds. Mega-corporations wage proxy wars, sponsoring teams to gain technological supremacy. Rival pilots settle personal vendettas in the arena, and at the center of it all stand the enigmatic Johnson brothers – creators of this grand spectacle, and the ultimate champions to dethrone.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 my-10 items-start">
            <div className="space-y-4 p-4 rounded-lg bg-card/40 border border-border/50">
                <h4 className="font-headline text-xl text-accent flex items-center gap-2"><Briefcase className="h-6 w-6"/>The Corporate Shadow War</h4>
                <p>For mega-corps like CyberDyne Systems, Trident Corp, and the elusive Oni Industries, the HyperForge is an R&D lab and a marketing stage. Victory means lucrative military contracts and global influence. Espionage and sabotage are just another Tuesday.
                </p>
            </div>
            <div className="space-y-4 p-4 rounded-lg bg-card/40 border border-border/50">
                <h4 className="font-headline text-xl text-accent flex items-center gap-2"><Drama className="h-6 w-6"/>The Pilot's Vendetta</h4>
                <p>Each pilot brings a unique story. The noble Solaris Sentinels clash with the aggressive Crimson Syndicate. Star pilots like 'Raven' or 'Zero-G' have their own fanbases, bitter rivals, and hidden motivations – from avenging fallen comrades to seeking personal redemption.
                </p>
            </div>
        </div>

        <div className="text-center py-8 my-8 bg-card/30 backdrop-blur-sm rounded-lg shadow-xl">
          <Users size={48} className="text-primary mx-auto mb-4" />
          <h2 className="font-headline text-3xl font-semibold mb-2 text-primary">Meet The Champions</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            At the apex of the HyperForge stand Brentwood, Trenton, and Maxwell Johnson, each piloting a Mecha of unparalleled power – the "Founder's Legacy" series. To face a Johnson is to challenge a legend.
          </p>
        </div>
      </section>

      {legacyMechas.length > 0 && (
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
      )}

       <Card className="bg-card/70 backdrop-blur-md">
            <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-3">
                    <Clapperboard className="text-accent" /> Logline
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-lg text-muted-foreground italic">
                In a world where technology and entertainment are tools of corporate power, a gifted but unknown pilot must climb the ranks of a global Mecha tournament to challenge three unbeatable champions, all while navigating a treacherous landscape of corporate espionage, personal vendettas, and the growing bond with their sentient machine.
                </p>
            </CardContent>
        </Card>
      
      {selectedMecha && (
        <MechaDetailsSheet
          mecha={selectedMecha}
          isOpen={isSheetOpen}
          onOpenChange={handleSheetOpenChange}
        />
      )}
    </div>
  );
}
