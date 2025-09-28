
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { MechaCard } from '@/components/game/MechaCard';
import type { Mecha, Pilot } from '@/lib/types';
import { Gift, Heart, Info, Users, Award, Sparkles, History, Briefcase, Drama, Copy, Check } from 'lucide-react'; 
import { useRouter } from 'next/navigation';
import { MechaDetailsSheet } from '@/components/game/MechaDetailsSheet';
import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder'; 
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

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
const founderMechasRawData: Array<Omit<Mecha, 'imageUrl' | 'qrCodeUrl' | 'createdAt' | 'updatedAt' | 'pilot' | 'pilotIds' | 'pilots' | 'minted' | 'owner' | 'userId' | 'voiceLines' | 'battleHistory' | 'marketValue'>> = [
  {
    id: 'LEGACY-BRENTWOOD-001',
    name: "Brentwood's Aegis Prime", 
    coreClass: 'Royal Vanguard', 
    rarity: "Founder's Legacy",
    description: "A colossal, heavily-armored sentinel, Brentwood's Aegis Prime stands as an unbreachable fortress. Its gleaming white and cobalt blue chassis is adorned with gold trim, signifying its champion status. Towering in height, it features an advanced energy shield system capable of absorbing massive amounts of damage, and its primary weapon is a particle projection cannon integrated into its right arm. Its silhouette is broad and imposing, designed for ultimate defense and steadfast protection – the final bastion of the HyperForge Arena.",
    backstory: "The first of the Johnson brothers' masterpieces, Aegis Prime is piloted by the eldest, Brentwood. It embodies his quiet strength, unwavering resolve, and protective nature. This Mecha is the ultimate defender, a testament to Brentwood's dedication to fair play and the integrity of the Tournament.",
    designPhilosophy: "To stand as an unyielding bulwark against all challengers, a beacon of tactical superiority and the ultimate test of a contender's might. Its design prioritizes defense and resilience above all else.",
    stats: { power: 85, armor: 100, speed: 60, syncRate: 90, luck: 70 },
  },
  {
    id: 'LEGACY-TRENTON-002',
    name: "Trenton's Sky Emperor", 
    coreClass: 'Celestial Striker', 
    rarity: "Founder's Legacy",
    description: "Sleek and hyper-aerodynamic, Trenton's Sky Emperor resembles a formidable fighter jet fused with an agile humanoid form, a god of the digital skies. Its primary colors are crimson red and gunmetal grey, with glowing orange energy conduits tracing its frame. It boasts large, variable-geometry wings for hypersonic flight and impossible maneuverability, and is armed with twin plasma cannons and razor-sharp energy blades. Its silhouette is sharp and aggressive, built for speed and absolute aerial dominance.",
    backstory: "Piloted by the ambitious Trenton Johnson, the Sky Emperor is a marvel of speed and precision. It reflects Trenton's bold vision, sharp intellect, and love for high-octane competition. This Mecha is designed to outmaneuver and overwhelm, a symbol of Trenton's relentless pursuit of excellence.",
    designPhilosophy: "To rule the skies with unparalleled speed and surgical striking power. Its design emphasizes agility, aerial combat prowess, and rapid, decisive engagement – a true challenge for aspiring aces.",
    stats: { power: 90, armor: 75, speed: 100, syncRate: 85, luck: 65 },
  },
  {
    id: 'LEGACY-MAXWELL-003',
    name: "Maxwell's World Breaker", 
    coreClass: 'Apex Juggernaut', 
    rarity: "Founder's Legacy",
    description: "Maxwell's World Breaker is a massive, quadrupedal Mecha built like an unstoppable siege engine, a force of nature barely contained. Its chassis is a rugged, earth-toned olive drab and metallic bronze, heavily armored and capable of traversing any terrain. It features a devastating shoulder-mounted railgun, seismic shockwave emitters, and multiple missile pods, designed for overwhelming firepower and battlefield reshaping capabilities. Its silhouette is low-slung and wide, emphasizing stability and raw, untamed destructive power.",
    backstory: "The youngest Johnson, Maxwell, pilots the World Breaker, a Mecha that mirrors his immense creative power, boundless energy, and unyielding determination. It's a symbol of raw potential and the ability to overcome any obstacle through sheer force of will and ingenuity. Few can withstand its onslaught.",
    designPhilosophy: "To be an unstoppable force of nature, capable of altering the very ground it walks upon and delivering overwhelming offensive might. A true test of endurance and power for any challenger.",
    stats: { power: 100, armor: 95, speed: 50, syncRate: 80, luck: 75 },
  },
];

const webSeriesPrompt = `
### Prompt for Generating a "MechaSoul: HyperForge Protocol" Web Series

**Role:** You are an expert screenwriter specializing in mature, character-driven cyberpunk anime, in the vein of *Ghost in the Shell*, *Psycho-Pass*, and *Gundam*. Your task is to generate a script for the pilot episode of a new web series titled **"MechaSoul: HyperForge Protocol"**.

**Series Logline:** In a neon-drenched future where corporate proxy wars are fought in a global Mecha tournament, a gifted but unknown pilot must climb the ranks to challenge three unbeatable champions, all while navigating a treacherous world of corporate espionage, personal vendettas, and the growing bond with their sentient machine.

**Key Themes:**
*   **The Ghost in the Machine:** The symbiotic relationship between pilot and Mecha. Is the Mecha just a tool, or does it develop its own "soul"?
*   **Legacy and Ambition:** The weight of living up to a visionary's dream versus forging one's own path.
*   **Corporate Dystopia:** How technology and entertainment are used as tools for corporate power and influence.
*   **Humanity vs. Progress:** Exploring the ethical lines of cybernetic enhancement, AI consciousness, and mechanized warfare disguised as sport.

**Core Elements & Setting:**
*   **The HyperForge Tournament:** The global stage. It's a dazzling, high-stakes spectacle held in the futuristic metropolis of **Neo-Kyoto** (year 2242).
*   **The Champions (The Antagonists to Overcome):** The legendary **Johnson Brothers**, who created the tournament and pilot the god-tier "Founder's Legacy" Mechas.
    *   **Brentwood:** The eldest, the stoic defender. Pilots the fortress-like **Aegis Prime**. He represents tradition and unbreakable will.
    *   **Trenton:** The ambitious aerial ace. Pilots the hypersonic **Sky Emperor**. He represents progress and ruthless efficiency.
    *   **Maxwell:** The youngest, the powerhouse creator. Pilots the devastating **World Breaker**. He represents raw, untamed potential.
*   **The Factions:**
    *   **Mega-Corporations:** **CyberDyne Systems** (ruthless efficiency), **Trident Corp** (naval/aquatic tech), and the mysterious **Oni Industries** (rumored to push ethical boundaries with their tech). They use teams as pawns.
    *   **Sponsored Teams:** The noble **Solaris Sentinels** (fighting for a sustainable future) and their rivals, the aggressive **Crimson Syndicate** (a tech cult obsessed with pushing Mechas to their absolute limits).
*   **Protagonist (To be created by you):** Create a compelling protagonist. Give them a unique background, a strong motivation for entering the tournament, and a distinct piloting style. Examples:
    *   A rookie pilot from the slums with a natural, almost psychic connection to their jury-rigged Mecha.
    *   A disgraced ex-corporate pilot seeking redemption.
    *   A brilliant engineer who built their own Mecha from scratch to prove a point.

**Instructions for the Pilot Episode Script (Titled: "The Spark"):**
1.  **Opening Scene (The Hook):** Start *in media res* with a visceral, high-energy HyperForge battle. Showcase a mid-tier battle between two established teams (e.g., Solaris Sentinels vs. Crimson Syndicate). Use this to establish the stakes, the spectacle, and the brutality of the tournament.
2.  **Introduce the Protagonist:** Cut from the high-octane battle to our protagonist's humble reality. Show, don't just tell, their motivation. Are they watching the battle on a flickering screen? Are they working in a grimy workshop, perfecting their Mecha? Establish their desire to enter the HyperForge.
3.  **The Inciting Incident:** The protagonist gets their chance. They acquire a forging pass, win a local qualifier, or are scouted by a minor team manager. This is their entry ticket into the big leagues.
4.  **Introduce the World:** Through the protagonist's journey to the main arena in Neo-Kyoto, reveal the world. Show the massive corporate billboards, the fan culture surrounding the pilots, and the stark contrast between the glittering towers and the industrial underbelly.
5.  **The First Challenge:** The episode should culminate in the protagonist's first official, low-stakes qualifying match. It shouldn't be against a champion, but against another hungry rookie. This is where we see their unique bond with their Mecha and their signature piloting style for the first time.
6.  **The Climax/Tease:** End the episode with a glimpse of the champions. As the protagonist celebrates their minor victory, have them see one of the Johnson brothers—Brentwood, Trenton, or Maxwell—either on a giant screen or in person. The champion should appear untouchable, god-like. The final shot should be the protagonist looking up at them, a look of awe and fierce determination in their eyes. This sets up the series' central goal.

**Dialogue Style:** Keep dialogue sharp, purposeful, and reflective of the cyberpunk setting. Mix technical jargon with personal, character-driven conversations.

**Output Format:** Standard screenplay format (Scene Heading, Action, Character, Dialogue).
`;


export default function LegacyPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedMecha, setSelectedMecha] = useState<Mecha | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [legacyMechas, setLegacyMechas] = useState<Mecha[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const now = new Date().toISOString();
    const processedFounderMechas: Mecha[] = founderMechasRawData.map(mechaData => ({
      ...mechaData,
      imageUrl: mechaData.id.includes('BRENTWOOD') ? 'https://storage.googleapis.com/vsd-public-bucket/warden.png' : mechaData.id.includes('TRENTON') ? 'https://storage.googleapis.com/vsd-public-bucket/striker.png' : 'https://storage.googleapis.com/vsd-public-bucket/oracle.png', 
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaData.id}`,
      marketValue: getInitialMarketValueByRarity(mechaData.rarity),
      battleHistory: [],
      pilotIds: [],
      pilots: [],
      minted: true,
      owner: "Johnson Family Legacy",
      userId: null, 
      voiceLines: undefined, 
      createdAt: now,
      updatedAt: now,
    }));
    setLegacyMechas(processedFounderMechas);
  }, []);

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(webSeriesPrompt.trim());
    toast({
      title: "Prompt Copied!",
      description: "The web series prompt has been copied to your clipboard.",
    });
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };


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
                <p>Mega-corporations like <strong className="text-foreground">CyberDyne Systems</strong>, <strong className="text-foreground">Trident Corp</strong>, and the elusive <strong className="text-foreground">Oni Industries</strong> pour billions into their sponsored teams. For them, HyperForge is the ultimate R&D lab and marketing stage. Victory means technological supremacy, lucrative military contracts, and global influence. Their pilots are often bound by iron-clad contracts, their Mechas testbeds for experimental and sometimes ethically dubious technology. Espionage, sabotage, and poaching top pilots are common tactics in this high-stakes game of corporate chess.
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

      <section className="max-w-5xl mx-auto space-y-6 mt-16">
        <Card className="bg-card/70 backdrop-blur-md">
            <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-3">
                    <Sparkles className="text-accent" /> For Creators: Web Series Prompt
                </CardTitle>
                <CardDescription>
                    Use this detailed prompt with a generative AI text model to create a script for a web series based on the MechaSoul universe.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <pre className="text-xs bg-muted/50 p-4 rounded-md overflow-x-auto max-h-[300px] text-foreground/80 whitespace-pre-wrap font-sans">
                    {webSeriesPrompt.trim()}
                </pre>
            </CardContent>
            <CardFooter>
                 <Button onClick={handleCopyPrompt} variant="outline">
                    {isCopied ? <Check className="mr-2 h-4 w-4 text-green-500" /> : <Copy className="mr-2 h-4 w-4" />}
                    {isCopied ? 'Copied!' : 'Copy Prompt'}
                </Button>
            </CardFooter>
        </Card>
      </section>
      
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
