
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Info, Sparkles, QrCode, CandlestickChart, Trophy, ShieldCheck, Bot, UserPlus } from 'lucide-react';
import Image from 'next/image';

export default function HowItWorksPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="How MechaSoul Works"
        subtitle="Your guide to forging, battling, and ascending in the HyperForge Protocol."
        icon={<Info size={36} />}
      />

      <section className="space-y-8">
        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Sparkles className="text-accent" />The Mecha Forge: Creation Hub</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-muted-foreground">
            <div className="grid md:grid-cols-2 gap-6 items-center">
              <div>
                <p className="mb-2">The Mecha Forge is where your journey begins. Here, you can bring powerful Mecha Soul Bots to life through two distinct methods, both utilizing VSD tokens, our primary in-game currency.</p>
                <h3 className="font-semibold text-lg text-foreground mb-2">1. Random Generation (Cost: 25 <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" />VSD)</h3>
                <p className="mb-4">Feeling lucky? Let the HyperForge decide your fate! For a modest sum of VSD, you can summon a Mecha with completely randomized attributes. This includes:</p>
                <ul className="list-disc list-inside space-y-1 pl-4 mb-4">
                  <li><strong>Unique Name & ID:</strong> Each Mecha is an individual entity.</li>
                  <li><strong>Core Class:</strong> Determines its general role (e.g., Juggernaut, Sniper).</li>
                  <li><strong>Rarity:</strong> From Common to the elusive Oni class, impacting its base potential and scarcity. We use a weighted system, so rarer Mechas are genuinely harder to obtain.</li>
                  <li><strong>AI-Generated Design:</strong> A unique visual appearance in our signature GITS Japanese animation style.</li>
                  <li><strong>Base Stats:</strong> Power, Armor, Speed, SyncRate, and Luck, forming its combat capabilities.</li>
                </ul>
                <h3 className="font-semibold text-lg text-foreground mb-2">2. Custom Forge (Cost: 150 <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" />VSD)</h3>
                <p>For those with a specific vision, the Custom Forge allows you to guide the AI. Provide a detailed text prompt describing your desired Mecha's appearance, style, features, and even weaponry. The AI will then interpret your prompt to generate a bespoke Mecha design and description. This is the premium way to craft a bot that truly reflects your style.</p>
              </div>
              <Image src="https://placehold.co/600x400.png" alt="Mecha Forging Process" width={600} height={400} className="rounded-lg shadow-md" data-ai-hint="forge creation GITS" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><UserPlus className="text-accent" />The Pilot Hangar: Commanders of Steel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-muted-foreground">
            <div className="grid md:grid-cols-2 gap-6 items-center">
                 <Image src="https://placehold.co/600x400.png" alt="Pilot Roster" width={600} height={400} className="rounded-lg shadow-md order-last md:order-first" data-ai-hint="pilot lineup GITS anime" />
              <div>
                <p className="mb-2">A Mecha is a formidable weapon, but a Pilot is its heart and soul. In the Pilot Hangar (found under the Forge tab), you can recruit or design the skilled individuals who will command your Mecha roster.</p>
                <p className="mb-4">Pilots bring unique personalities, backstories, and potentially tactical advantages to your Mechas. They come from diverse backgrounds:</p>
                <ul className="list-disc list-inside space-y-1 pl-4 mb-4">
                  <li><strong>Humans:</strong> Battle-scarred veterans, prodigious young talents, or cunning strategists from the sprawling megacities.</li>
                  <li><strong>Alien Humanoids:</strong> Beings from distant worlds, possessing unique physiologies or cultural approaches to combat that can offer unconventional tactics.</li>
                  <li><strong>AI Constructs:</strong> Sophisticated artificial intelligences, ranging from emotionless tactical processors to emergent personalities with their own digital "souls".</li>
                </ul>
                <p className="mb-2">Like Mechas, Pilots can be acquired through:</p>
                <h3 className="font-semibold text-lg text-foreground mb-1">1. Random Recruitment (Cost: 15 <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" />VSD)</h3>
                <p className="mb-3">Acquire a pilot with a randomly generated appearance, species, name, and backstory.</p>
                <h3 className="font-semibold text-lg text-foreground mb-1">2. Custom Design (Cost: 75 <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" />VSD)</h3>
                <p>Provide a detailed description to the AI to generate a pilot tailored to your specifications, including their look, personality, and preferred species.</p>
                <p className="mt-3">A skilled pilot, well-matched with their Mecha, can be the difference between victory and defeat. Building a diverse and capable pilot roster is crucial for success in the HyperForge Protocol.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><QrCode className="text-accent" />Battle Hub & QR System: Engage & Explore</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
             <div className="grid md:grid-cols-2 gap-6 items-center">
               <Image src="https://placehold.co/600x400.png" alt="QR Code Scanning" width={600} height={400} className="rounded-lg shadow-md order-last md:order-first" data-ai-hint="qr scan GITS" />
                <div>
                    <p className="mb-4">Every Mecha you forge comes with a unique QR code, its digital fingerprint. The Battle Hub is your gateway to interacting with other Mechas and players (conceptually, as direct PvP is simulated for now).</p>
                    <ul className="list-disc list-inside space-y-2 pl-4">
                    <li><strong>Scan Mecha Profiles:</strong> Encounter another Mecha's QR code? Scan it to instantly view its detailed profile, including stats, rarity, and owner (if minted). This is perfect for scouting opponents or admiring collections. Our system navigates you directly to the Mecha's dedicated details page.</li>
                    <li><strong>Initiate Battles (Conceptual):</strong> In a full implementation, scanning specific types of QR codes could directly challenge another player to a battle or trigger PvE encounters.</li>
                    <li><strong>Share Your Mechas:</strong> Display your Mecha's QR code for others to scan and admire.</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><CandlestickChart className="text-accent" />Trading Terminal: Master the Market</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>The Trading Terminal (Order Page) is a simulated exchange environment where you can engage with the MechaSoul economy. While it uses mock data for now, it demonstrates the potential for a player-driven market.</p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li><strong>Trade Assets:</strong> Practice trading in-game assets like 'MECHA' and 'SOUL' tokens against 'VSD' (Virtual System Dollar), our stable in-game currency.</li>
              <li><strong>Order Book:</strong> Observe simulated buy (bid) and sell (ask) orders to understand market depth.</li>
              <li><strong>Price Charts:</strong> View mock price history for asset pairs.</li>
              <li><strong>Place Orders:</strong> Experiment with placing limit and market orders to buy or sell assets.</li>
              <li><strong>Manage Balances:</strong> Keep track of your mock VSD, MECHA, and SOUL balances.</li>
            </ul>
            <p className="mt-2">This feature lays the groundwork for a future where players could trade valuable in-game items and resources, including potentially minted NFT Mechas on external marketplaces.</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Trophy className="text-accent" />Championship & Rankings: Rise to Glory</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <div className="grid md:grid-cols-2 gap-6 items-center">
                <div>
                    <p className="mb-4">The HyperForge Protocol isn't just about creation; it's about proving your mettle. The Championship system is where legends are made.</p>
                    <ul className="list-disc list-inside space-y-2 pl-4">
                    <li><strong>Live Leaderboard:</strong> Track your progress and see how you stack up against other pilots globally.</li>
                    <li><strong>Tiered System:</strong> Battle your way through ranks from Bronze, Silver, Gold, Platinum, all the way to the coveted Oni Class. Each tier signifies your skill and dedication.</li>
                    <li><strong>Earn Points:</strong> Engage in ranked battles (conceptual) to earn Championship Points and climb the ladder.</li>
                    <li><strong>Forge Champion:</strong> The ultimate accolade. Periodically, the top player is crowned Forge Champion, receiving exclusive rewards and eternal bragging rights.</li>
                    </ul>
                </div>
                <Image src="https://placehold.co/600x400.png" alt="Championship Arena" width={600} height={400} className="rounded-lg shadow-md" data-ai-hint="trophy champion GITS" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><ShieldCheck className="text-accent" />NFT Minting: True Ownership & Power</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>Take your Mecha ownership to the next level by minting it as an NFT (Non-Fungible Token) on the blockchain. This transforms your in-game creation into a unique, verifiable digital asset.</p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li><strong>Proof of Ownership:</strong> The NFT serves as undeniable proof that you own that specific Mecha.</li>
              <li><strong>Trading Potential:</strong> Minted Mechas could potentially be traded on compatible third-party NFT marketplaces.</li>
              <li><strong>Stat Boost:</strong> Minting your Mecha grants it a permanent slight increase in its base stats (Power and Armor), making it more formidable.</li>
              <li><strong>VSD Cost:</strong> This process requires VSD tokens, adding a strategic layer to your collection management.</li>
            </ul>
            <p className="mt-2">Minting is optional but offers significant advantages for dedicated collectors and competitive players.</p>
          </CardContent>
        </Card>
      </section>

      <section className="text-center py-8">
        <h2 className="font-headline text-3xl font-semibold mb-4 text-primary">Ready to Forge Your Legend?</h2>
        <p className="text-lg text-muted-foreground mb-6">
          The HyperForge Protocol awaits. Dive in, create your ultimate Mecha, and etch your name in the annals of MechaSoul history.
        </p>
        <PageTitle actions={
            <div className="flex flex-col sm:flex-row justify-center gap-4">
             <Bot className="text-primary" /> 
            </div>
        } title={""} /> 
      </section>
    </div>
  );
}

    