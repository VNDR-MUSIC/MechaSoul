
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import type { Mecha, Pilot } from '@/lib/types'; // Added Pilot
import { Gift, Heart, Info, Users, Award, Sparkles, History, Briefcase, Drama } from 'lucide-react'; 
import { useRouter } from 'next/navigation';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder'; 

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

// Define the raw data structure first
const founderMechasRawData: Array<Omit<Mecha, 'qrCodeUrl' | 'createdAt' | 'updatedAt' | 'pilot' | 'pilotId' | 'minted' | 'owner' | 'userId' | 'voiceLines' | 'battleHistory' | 'marketValue'>> = [
  {
    id: 'LEGACY-BRENTWOOD-001',
    name: "Brentwood's Aegis Prime", 
    coreClass: 'Royal Vanguard', 
    rarity: "Founder's Legacy",
    description: "A colossal, heavily-armored sentinel, Brentwood's Aegis Prime stands as an unbreachable fortress. Its gleaming white and cobalt blue chassis is adorned with intricate gold filigree, signifying its champion status. Towering in height, it features an advanced, multi-layered energy shield system capable of absorbing and redirecting massive amounts of damage. Its primary weapon is a particle projection cannon integrated into its right arm, capable of both precise blasts and wide-area discharges. Its silhouette is broad and imposing, designed for ultimate defense and steadfast protection – the final bastion of the HyperForge Arena.",
    backstory: "The first of the Johnson brothers' masterpieces, Aegis Prime is piloted by the eldest, Brentwood. It embodies his quiet strength, unwavering resolve, and protective nature over the tournament his family built. This Mecha is the ultimate defender, a testament to Brentwood's dedication to fair play and the integrity of the Tournament, standing as the gatekeeper against all who would challenge its honor.",
    designPhilosophy: "To stand as an unyielding bulwark against all challengers, a beacon of tactical superiority and the ultimate test of a contender's might. Its design prioritizes defense and resilience above all else, forcing opponents to find new strategies to overcome its nigh-invincible presence.",
    stats: { power: 85, armor: 100, speed: 60, syncRate: 90, luck: 70 },
    imageUrl: 'https://placehold.co/600x800/FFFFFF/3B82F6?text=Aegis%0APrime',
  },
  {
    id: 'LEGACY-TRENTON-002',
    name: "Trenton's Sky Emperor", 
    coreClass: 'Celestial Striker', 
    rarity: "Founder's Legacy",
    description: "Sleek and hyper-aerodynamic, Trenton's Sky Emperor resembles a formidable fighter jet fused with an agile humanoid form, a god of the digital skies. Its primary colors are crimson red and gunmetal grey, with glowing orange energy conduits tracing its frame like veins of magma. It boasts large, variable-geometry wings for hypersonic flight and impossible maneuverability, and is armed with twin rapid-fire plasma cannons and razor-sharp, super-heated energy blades that extend from its wrists. Its silhouette is sharp and aggressive, built for speed and absolute aerial dominance.",
    backstory: "Piloted by the ambitious Trenton Johnson, the Sky Emperor is a marvel of speed and precision engineering. It reflects Trenton's bold vision, sharp intellect, and love for high-octane competition. This Mecha is designed to outmaneuver and overwhelm any opponent, a symbol of Trenton's relentless pursuit of excellence and his desire to push the boundaries of what's possible.",
    designPhilosophy: "To rule the skies with unparalleled speed and surgical striking power. Its design emphasizes agility, aerial combat prowess, and rapid, decisive engagement – a true challenge for aspiring aces who dare to look up.",
    stats: { power: 90, armor: 75, speed: 100, syncRate: 85, luck: 65 },
    imageUrl: 'https://placehold.co/600x800/EF4444/404040?text=Sky%0AEmperor',
  },
  {
    id: 'LEGACY-MAXWELL-003',
    name: "Maxwell's World Breaker", 
    coreClass: 'Apex Juggernaut', 
    rarity: "Founder's Legacy",
    description: "Maxwell's World Breaker is a massive, quadrupedal Mecha built like an unstoppable siege engine, a force of nature barely contained. Its chassis is a rugged, earth-toned olive drab and metallic bronze, heavily armored and capable of traversing any terrain. It features a devastating shoulder-mounted railgun that can fire projectiles at near-light speed, seismic shockwave emitters on each leg, and multiple concealed missile pods for saturation bombardment. Its silhouette is low-slung and wide, emphasizing stability and raw, untamed destructive power.",
    backstory: "The youngest Johnson brother, Maxwell, pilots the World Breaker, a Mecha that mirrors his immense creative power, boundless energy, and unyielding determination. It's a symbol of raw potential and the ability to overcome any obstacle through sheer force of will and overwhelming ingenuity. Few can withstand its onslaught, and those who do are never the same.",
    designPhilosophy: "To be an unstoppable force of nature, capable of altering the very ground it walks upon and delivering overwhelming offensive might from all ranges. A true test of endurance and power for any challenger who dares to stand in its path.",
    stats: { power: 100, armor: 95, speed: 50, syncRate: 80, luck: 75 },
    imageUrl: 'https://placehold.co/600x800/84CC16/78350F?text=World%0ABreaker',
  },
];


export default function LegacyPage() {
  const router = useRouter();
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [legacyMechas, setLegacyMechas] = useState<Mecha[]>([]);

  useEffect(() => {
    const now = new Date(); // Use a consistent Date object or ISO string
    const processedFounderMechas = founderMechasRawData.map(mechaData => ({
      ...mechaData,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaData.id}`,
      marketValue: getInitialMarketValueByRarity(mechaData.rarity),
      battleHistory: [],
      pilotId: null,
      pilot: null,
      minted: true, // Founder's mechas are inherently special
      owner: "Johnson Family Legacy",
      userId: null, // No specific user owns these
      voiceLines: undefined, // No specific voice lines defined here
      createdAt: now, 
      updatedAt: now,
    }));
    setLegacyMechas(processedFounderMechas);
  }, []);


  const viewMechaDetails = (mecha: Mecha) => {
    setSelectedMecha(mecha);
    setIsSheetOpen(true);
  };
  
  const handleSheetOpenChange = (open: boolean, updatedMecha?: Mecha) => {
    setIsSheetOpen(open);
    if (!open) {
      setSelectedMecha(null);
    }
    if (updatedMecha && selectedMecha && updatedMecha.id === selectedMecha.id) {
        setSelectedMecha(updatedMecha);
        setLegacyMechas(prev => prev.map(m => m.id === updatedMecha.id ? updatedMecha : m));
    }
  };


  return (
    <div className="space-y-12">
      <PageTitle
        title="The HyperForge Legacy: Tournament of Champions"
        subtitle="Where legends are forged, corporations clash, and the sons of a visionary guard their thrones."
        icon={<Award size={40} className="text-yellow-400" />}
      />

      <section className="prose prose-invert prose-lg max-w-5xl mx-auto text-muted-foreground space-y-6">
        <p className="text-2xl font-headline text-primary italic text-center">
          "In the neon-drenched arenas of Neo-Kyoto, where steel met soul, the HyperForge Tournament wasn't just a game... it was a crucible."
        </p>
        
        <p>
          The year is 2242. The <strong className="text-foreground">HyperForge Grand Tournament</strong> electrifies the globe. It's the zenith of Mecha piloting, a dazzling spectacle of strategy, skill, and sentient Soul Bots. Yet, beneath the roar of the crowds and the clash of titans, a complex drama unfolds. At its center: the enigmatic Johnson brothers – <strong className="text-primary">Brentwood, Trenton, and Maxwell</strong> – creators of this grand arena, and the ultimate champions to dethrone.
        </p>

        <div className="border-l-4 border-accent pl-6 py-4 my-8 bg-card/50 backdrop-blur-sm rounded-r-lg shadow-md">
          <h3 className="font-headline text-2xl text-accent flex items-center gap-2"><History className="h-7 w-7"/>Echoes of Genesis: A Father's Dream, A Brothers' Pact</h3>
          <p className="mt-2">
            Decades prior, in the flickering light of their father's workshop, the Johnson brothers forged their first battle bots from scrap and dreams. Dr. Preston Johnson, a maverick roboticist, fanned the flames of their youthful rivalry, teaching them that every gear and circuit held a spark of potential. He envisioned a future where human and machine could achieve a perfect synergy, a dance of mind and metal. These weren't just childhood games; they were the genesis of a revolution.
          </p>
        </div>

        <div>
          <h3 className="font-headline text-2xl text-primary flex items-center gap-2"><Sparkles className="h-7 w-7"/>The Tournament Forged: A New Horizon, Old Grudges</h3>
          <p className="mt-2">
            Carrying their father's vision, the brothers, now titans of the tech world, launched the HyperForge. It became a global phenomenon, a self-sustaining ecosystem where pilots and their Mechas evolve. But the tournament is more than sport. It's a battleground for corporate ambitions and deeply personal vendettas.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 my-10 items-start">
            <div className="space-y-4 p-4 rounded-lg bg-card/40 border border-border/50">
                <h4 className="font-headline text-xl text-accent flex items-center gap-2"><Briefcase className="h-6 w-6"/>The Corporate Shadow War</h4>
                <p>Mega-corporations like <strong className="text-foreground">CyberDyne Systems</strong>, <strong className="text-foreground">Trident Corp</strong>, and the elusive <strong className="text-foreground">Oni Industries</strong> pour billions into their sponsored teams. For them, HyperForge is the ultimate R&amp;D lab and marketing stage. Victory means technological supremacy, lucrative military contracts, and global influence. Their pilots are often bound by iron-clad contracts, their Mechas testbeds for experimental and sometimes ethically dubious technology. Espionage, sabotage, and poaching top pilots are common tactics in this high-stakes game of corporate chess.
                </p>
            </div>
            <div className="space-y-4 p-4 rounded-lg bg-card/40 border border-border/50">
                <h4 className="font-headline text-xl text-accent flex items-center gap-2"><Drama className="h-6 w-6"/>Pilot Dramas & Team Rivalries</h4>
                <p>Each team and pilot brings a unique story. The <strong className="text-foreground">Solaris Sentinels</strong>, backed by renewable energy giant Helios Corp, fight for a sustainable future, their Mechas often adorned with solar panels and nature-inspired motifs. They clash ideologically and physically with the <strong className="text-foreground">Crimson Syndicate</strong>, rumored to have ties to underground tech cults, whose pilots are known for their aggressive, almost berserker-like combat styles. Star pilots, like the stoic ace <strong className="text-foreground">'Raven'</strong> or the flamboyant crowd-pleaser <strong className="text-foreground">'Zero-G'</strong>, have their own loyal fanbases, bitter rivals, and hidden motivations – from avenging fallen comrades to seeking redemption for past failures.
                </p>
            </div>
        </div>


        <div className="text-center py-8 my-8 bg-card/30 backdrop-blur-sm rounded-lg shadow-xl">
          <Users size={48} className="text-primary mx-auto mb-4 animate-pulse" />
          <h2 className="font-headline text-3xl font-semibold mb-2 text-primary">The Champions' Throne: The Founder's Legacy Mechas</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            At the apex of the HyperForge Tournament stand Brentwood, Trenton, and Maxwell, each piloting a Mecha of unparalleled power and sophistication – the "Founder's Legacy" series. These are not merely machines; they are extensions of their creators' souls, the benchmarks against which all aspirants are measured. To face a Johnson is to challenge a legend. To defeat one... is to become one, seizing not just victory, but a piece of the HyperForge itself. Many believe the brothers hold secrets to Mecha-Pilot synchronization that could revolutionize the sport, making their defeat even more coveted.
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
            <h3 className="font-headline text-2xl text-primary flex items-center justify-center gap-2"><Gift className="h-7 w-7"/>A Father's Pride, A World's Stage</h3>
            <p className="mt-4 text-xl text-foreground leading-relaxed italic">
            "To my sons, <span className="font-bold text-primary">Brentwood</span>, <span className="font-bold text-primary">Trenton</span>, and <span className="font-bold text-primary">Maxwell</span>,"
            </p>
            <p className="mt-2 text-lg text-muted-foreground leading-relaxed">
            "From humble workshop beginnings to this global arena, your journey astonishes. These Mechas, symbols of your unique spirits, now stand as titans. The corporations vie, the pilots dream, the world watches. Remember the core of it all: the spark of creation, the thrill of fair challenge, the bond between pilot and machine. May your HyperForge Tournament not just entertain, but inspire innovation, courage, and integrity in all who enter its gates. Your legacy is not just in steel, but in the echoes of every battle, every triumph, every heart you ignite."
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
        <p>The HyperForge Grand Tournament: Where glory is sought, fortunes are made, and legends are forged in fire and steel. Do you have what it takes?</p>
      </div>
    </div>
  );
}
