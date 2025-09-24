
import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Info, Sparkles, CandlestickChart, Trophy, ShieldCheck, UserPlus, Bot as BotIcon, Gamepad2, QrCode, Trash2 } from 'lucide-react';
import Image from 'next/image'; 
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';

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
                <p className="mb-2">The Mecha Forge is where your journey begins. Here, you can bring powerful Mecha Soul Bots to life through two distinct methods, both utilizing VSD Lite, our primary in-game currency.</p>
                <h3 className="font-semibold text-lg text-foreground mb-2">1. Random Generation (Cost: 3 <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={48} height={48} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" /> VSD Lite)</h3>
                <p className="mb-4">Feeling lucky? Let the HyperForge decide your fate! For a modest sum, you can summon a Mecha with completely randomized attributes. This includes:</p>
                <ul className="list-disc list-inside space-y-1 pl-4 mb-4">
                  <li><strong>Unique Name & ID:</strong> Each Mecha is an individual entity.</li>
                  <li><strong>Core Class:</strong> Determines its general role (e.g., Juggernaut, Sniper).</li>
                  <li><strong>Rarity:</strong> From Common to the elusive Oni class, impacting its base potential and scarcity. We use a weighted system, so rarer Mechas are genuinely harder to obtain.</li>
                  <li><strong>AI-Generated Design:</strong> A unique visual appearance in our signature GITS Japanese animation style.</li>
                  <li><strong>Base Stats:</strong> Power, Armor, Speed, SyncRate, and Luck.</li>
                </ul>
                <h3 className="font-semibold text-lg text-foreground mb-2">2. Custom Forge (Cost: 7 <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={48} height={48} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" /> VSD Lite)</h3>
                <p>For those with a specific vision, the Custom Forge allows you to guide the AI. Provide a detailed text prompt describing your desired Mecha. The AI will interpret your prompt to generate a bespoke Mecha design and description.</p>
              </div>
              <ImagePlaceholder iconType="bot" dataAiHint="forge creation" aspectRatio="aspect-video" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><UserPlus className="text-accent" />The Pilot Hangar: Commanders of Steel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 text-muted-foreground">
            <div className="grid md:grid-cols-2 gap-6 items-center">
                 <ImagePlaceholder iconType="users" dataAiHint="pilot lineup" aspectRatio="aspect-video" className="order-last md:order-first" />
              <div>
                <p className="mb-2">A Mecha is a formidable weapon, but a Pilot is its heart and soul. In the Pilot Hangar, you can recruit skilled individuals who will command your Mecha roster.</p>
                <p className="mb-4">Pilots bring unique personalities and tactical advantages. A well-matched pilot can boost a Mecha's stats and unlock its true potential. They come from diverse backgrounds:</p>
                <ul className="list-disc list-inside space-y-1 pl-4 mb-4">
                  <li><strong>Humans:</strong> Battle-scarred veterans or prodigious young talents.</li>
                  <li><strong>Alien Humanoids:</strong> Beings from distant worlds with unconventional tactics.</li>
                  <li><strong>AI Constructs:</strong> Sophisticated artificial intelligences with their own digital "souls".</li>
                </ul>
                <p>Like Mechas, Pilots can be acquired through Random Recruitment or Custom Design in the Forge.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Gamepad2 className="text-accent" />Battle Hub & QR System: Engage & Explore</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
             <div className="grid md:grid-cols-2 gap-6 items-center">
               <ImagePlaceholder iconType="qr-code" dataAiHint="qr scan" aspectRatio="aspect-video" className="order-last md:order-first" />
                <div>
                    <p className="mb-4">Every Mecha you forge comes with a unique QR code, its digital fingerprint. The Battle Hub is your gateway to interacting with other Mechas.</p>
                    <ul className="list-disc list-inside space-y-2 pl-4">
                    <li><strong>Challenge Mechas:</strong> See a QR code in a Mecha's profile? Click it to instantly load that Mecha as an opponent in the Battle Hub, ready for a simulated fight.</li>
                    <li><strong>Scan Opponents:</strong> Use the QR Scanner in the Battle Hub to load an opponent's profile by scanning their code in real life.</li>
                    <li><strong>Manual Entry:</strong> Manually enter a Mecha's Serial # to challenge them.</li>
                    <li><strong>Challenge Sentinels:</strong> Test your skills against AI-controlled HyperForge Sentinels.</li>
                    </ul>
                </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><CandlestickChart className="text-accent" />The Marketplace: Master the Economy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>The Marketplace is a live exchange where you can engage with the MechaSoul economy by buying and selling minted Mechas with other players.</p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li><strong>Buy Mechas:</strong> Browse active listings from other players and purchase their minted Mechas using your VSD Lite balance.</li>
              <li><strong>Sell Mechas:</strong> List your own minted Mechas for sale. Set your price in VSD Lite and put your creation on the market for others to acquire.</li>
              <li><strong>Live Listings:</strong> The marketplace is updated in real-time, showing the latest Mechas available for purchase from the community.</li>
            </ul>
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
                    <li><strong>Live Leaderboard:</strong> Track your progress based on the total Market Value of your Mecha collection.</li>
                    <li><strong>Tiered System:</strong> Battle to increase your Mechas' value and climb through ranks from Bronze to the coveted Oni Class.</li>
                    <li><strong>Earn Value:</strong> A Mecha's market value increases with each battle. Victories provide the largest boost, but even defeats grant experience and value.</li>
                    <li><strong>Forge Champion:</strong> The ultimate accolade. Periodically, the top player is crowned Forge Champion, receiving exclusive rewards.</li>
                    </ul>
                </div>
                <ImagePlaceholder iconType="trophy" dataAiHint="trophy champion" aspectRatio="aspect-video" />
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><Trash2 className="text-accent" />Asset Management: Scrapping</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>Not every Mecha is a masterpiece. The Scrapping feature allows you to recycle unwanted Mechas, freeing up hangar space and recovering a portion of their value.</p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li><strong>Recycle Assets:</strong> Permanently delete a Mecha from your collection.</li>
              <li><strong>Recover VSD:</strong> Instantly receive 30% of the Mecha's current market value back in VSD Lite.</li>
              <li><strong>Strategic Choice:</strong> Use scrapping to fund new forging attempts or to purchase a powerful Mecha from the marketplace.</li>
            </ul>
             <p className="mt-2 text-sm text-yellow-400/80">Note: Mechas currently listed on the marketplace cannot be scrapped.</p>
          </CardContent>
        </Card>

        <Card className="bg-card/80 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-2"><ShieldCheck className="text-accent" />Conceptual NFTs: Ownership & Power</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>To demonstrate the principles of true digital ownership, you can "mint" your Mechas. This process simulates creating a unique, verifiable digital asset (an NFT) on a blockchain, providing powerful in-game benefits.</p>
            <ul className="list-disc list-inside space-y-2 pl-4">
              <li><strong>Verifiable Ownership:</strong> The NFT acts as undeniable proof that you own that specific Mecha within the game's ecosystem.</li>
              <li><strong>Enables Trading:</strong> Only minted Mechas can be listed on the public marketplace for other players to buy and sell.</li>
              <li><strong>Permanent Stat Boost:</strong> Minting your Mecha grants it a permanent increase to its base Power and Armor stats, making it more formidable.</li>
              <li><strong>VSD Lite Cost:</strong> This process requires a small amount of VSD Lite, adding a strategic layer to your collection management.</li>
            </ul>
            <p className="mt-2">While this is a simulation and no real cryptocurrency is used, it perfectly models the utility and benefits that NFTs can bring to a gaming economy.</p>
          </CardContent>
        </Card>
      </section>

      <section className="text-center py-8">
        <h2 className="font-headline text-3xl font-semibold mb-4 text-primary">Ready to Forge Your Legend?</h2>
        <p className="text-lg text-muted-foreground mb-6">
          The HyperForge Protocol awaits. Dive in, create your ultimate Mecha, and etch your name in the annals of MechaSoul history.
        </p>
        <BotIcon size={40} className="text-primary inline-block" />
      </section>
    </div>
  );
}

    