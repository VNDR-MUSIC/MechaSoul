
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen, Bot, Sparkles, Gamepad2, CandlestickChart, Handshake, ShieldCheck, Trophy, Trash2, Info, UserPlus, QrCode, Volume2, Coins, Gift, Map, Wrench, Swords, History as HistoryIcon, Download } from 'lucide-react';
import Link from 'next/link';

const GuideSection = ({ id, icon, title, children }: { id: string, icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <div id={id} className="space-y-4 border-l-4 border-primary pl-6 py-4 relative scroll-mt-20">
        <div className="absolute -left-5 top-4 bg-background p-2 rounded-full border-2 border-primary">
            {icon}
        </div>
        <h2 className="font-headline text-3xl text-primary">{title}</h2>
        <div className="prose prose-invert prose-lg max-w-none text-muted-foreground space-y-3">
            {children}
        </div>
    </div>
);


export default function MechaLMPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="MechaPedia: The MechaSoul Bible"
        subtitle="Your all-encompassing guide to the MechaSoul: HyperForge Protocol universe."
        icon={<BookOpen size={36} />}
      />

       <Card className="bg-card/80 backdrop-blur-md shadow-2xl shadow-primary/30 border border-primary/40 text-center">
        <CardHeader>
          <Bot className="mx-auto h-16 w-16 text-primary animate-pulse" />
          <CardTitle className="font-headline text-4xl text-primary mt-4">Ask Symbi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg text-foreground max-w-2xl mx-auto">
            This entire guide is the source material for the in-game chatbot, Symbi. For quick questions or interactive guidance, use the chat icon in the bottom right corner of your screen!
          </p>
        </CardContent>
      </Card>
      
      <div className="space-y-16">
        <GuideSection id="navigating-the-application" icon={<Map className="h-6 w-6 text-primary" />} title="Navigating the Application">
            <p>
                The main menu, accessible via the hamburger icon in the top-right corner, is your gateway to all features of the MechaSoul universe. Here's a breakdown of each section.
            </p>
            <ul>
                <li><strong><Link href="/forge" className="hover:text-primary underline">The Forge</Link>:</strong> This is the creation hub. Navigate here to spend VSD Lite on generating new Mechas and recruiting new Pilots.</li>
                <li><strong><Link href="/my-mechas" className="hover:text-primary underline">Mecha Hangar</Link>:</strong> Go here to view your entire collection of Mechas. From this page, you can select any Mecha to view its detailed stats, assign a pilot, or manage it.</li>
                <li><strong><Link href="/my-pilots" className="hover:text-primary underline">Pilot Roster</Link>:</strong> Similar to the Hangar, this is where you can view all the Pilots you've recruited.</li>
                <li><strong><Link href="/battle" className="hover:text-primary underline">Battle Hub</Link>:</strong> The arena for all combat. Visit this page to challenge AI Sentinels or other players' Mechas by scanning their QR code or entering their serial number.</li>
                 <li><strong><Link href="/arena" className="hover:text-primary underline">Experimental Arena</Link>:</strong> A special zone to test cutting-edge features. Currently, you can generate cinematic AI battle animations between two of your own Mechas.</li>
                <li><strong><Link href="/order" className="hover:text-primary underline">Marketplace</Link>:</strong> The central trading exchange. Here you can browse all publicly listed Mechas for sale and purchase them using your VSD Lite.</li>
                <li><strong><Link href="/trades" className="hover:text-primary underline">P2P Trading</Link>:</strong> This page is your hub for direct negotiations. You can create new offers to other players, and view or respond to incoming offers you've received.</li>
                <li><strong><Link href="/championship" className="hover:text-primary underline">Championship</Link>:</strong> View the global leaderboard, see the top players, and check your own ranking based on the total Mecha market value.</li>
                <li><strong><Link href="/auction" className="hover:text-primary underline">Auction House</Link>:</strong> A planned feature where the rarest, one-of-a-kind assets will be auctioned off to the highest bidder.</li>
                <li><strong><Link href="/replays" className="hover:text-primary underline">Battle Replays</Link>:</strong> Review the outcomes of recent battles across the platform and spend VSD Lite to generate a cinematic AI animation of any fight.</li>
                <li><strong><Link href="/web-series" className="hover:text-primary underline">Web Series</Link>:</strong> A sneak peek at the upcoming animated series based on the MechaSoul lore.</li>
                <li><strong><Link href="/legacy" className="hover:text-primary underline">The Legacy</Link>:</strong> Delve into the official story and lore of the HyperForge Protocol, the Johnson Brothers, and the world of MechaSoul.</li>
                <li><strong><Link href="/how-it-works" className="hover:text-primary underline">How It Works</Link>:</strong> A quick-start guide to the core concepts of the game.</li>
                <li><strong><Link href="/mechalm" className="hover:text-primary underline">MechaPedia</Link>:</strong> You are here! The all-encompassing guide to every feature.</li>
                <li><strong><Link href="/profile" className="hover:text-primary underline">Profile &amp; Data</Link>:</strong> Manage your account, link your crypto wallet (for future on-chain features), and export/import your hangar data via QR code.</li>
                <li><strong><Link href="/pilots" className="hover:text-primary underline">Find a Pilot</Link>:</strong> A directory to search for other players in the game.</li>
                <li><strong><Link href="/faq" className="hover:text-primary underline">FAQ</Link>:</strong> Find answers to frequently asked questions about the game and its mechanics.</li>
                <li><strong><Link href="/hidden-agenda" className="hover:text-primary underline">The Vision</Link>:</strong> Read about the educational philosophy and long-term vision behind the MechaSoul project.</li>
            </ul>
        </GuideSection>

        <GuideSection id="the-forge-hangar-creation-management" icon={<Sparkles className="h-6 w-6 text-primary" />} title="The Forge & Hangar: Creation & Management">
            <p>
                The <Link href="/forge" className="hover:text-primary underline">Forge</Link> and <Link href="/my-mechas" className="hover:text-primary underline">Hangar</Link> are the heart of your operation, where you create and manage your assets.
            </p>
            <ul>
                <li><strong>Mecha Forge (Random Generation):</strong> For a cost of <strong className="text-foreground">3 VSD Lite</strong>, the AI will generate a Mecha with completely random attributes. The rarity is determined by a weighted probability system to ensure higher tiers are excitingly scarce.</li>
                <li><strong>Mecha Forge (Custom Design):</strong> For <strong className="text-foreground">7 VSD Lite</strong>, you provide the AI with a detailed text prompt to create a unique, personalized Mecha.</li>
                <li><strong>Pilot Recruitment (Random):</strong> For a cost of <strong className="text-foreground">1 VSD Lite</strong>, you can recruit a pilot with a randomly generated backstory, trait, and stat boost.</li>
                <li><strong>Pilot Recruitment (Custom):</strong> For <strong className="text-foreground">3 VSD Lite</strong>, you can describe your ideal ace, and the AI will create a pilot that fits your vision.</li>
                <li><strong>Assigning Pilots:</strong> From a Mecha's detail page in your <Link href="/my-mechas" className="hover:text-primary underline">Hangar</Link>, you can assign any available pilot. Standard Mechas can have up to <strong className="text-foreground">2 pilots</strong>, while Custom-Forged Mechas can have up to <strong className="text-foreground">3</strong>. Each pilot's stat boost will stack. Pilots have a 24-hour cooldown after being assigned to a *new* Mecha.</li>
                 <li><strong>Weighted Rarity Logic:</strong> To keep the discovery process exciting, the rarity of randomly generated Mechas is not purely random. It follows a weighted system to make high-tier Mechas feel truly special. The approximate probabilities are: Common (~65%), Rare (~25%), Epic (~8%), and Legendary (~2%). The system determines the rarity *before* generating the Mecha, then instructs the AI to create a design that fits that rarity level.</li>
            </ul>
        </GuideSection>

        <GuideSection id="the-battle-hub-proving-ground" icon={<Gamepad2 className="h-6 w-6 text-primary" />} title="The Battle Hub: Proving Ground">
            <p>
                The <Link href="/battle" className="hover:text-primary underline">Battle Hub</Link> is where you test your Mecha's might and increase its value. Victories provide the biggest boost to Market Value, but even losses grant a small increase.
            </p>
             <ul>
                <li><strong>HyperForge Sentinels:</strong> These are AI-controlled practice bots. Fighting them is a great way to learn the ropes and does <strong className="text-foreground">not</strong> affect your Mecha's Market Value.</li>
                <li><strong>Player Mechas:</strong> Challenge any Mecha in the game by loading their Serial # or by scanning their QR code. Winning a ranked battle increases your Mecha's Market Value. Be warned: losing will decrease it!</li>
                <li><strong>Random Battle:</strong> Use the "Find Random Battle" button to be matched against another player's Mecha from the global fleet.</li>
            </ul>
        </GuideSection>
        
        <GuideSection id="downloading-assets" icon={<Download className="h-6 w-6 text-primary" />} title="Downloading Your Assets">
            <p>
                You can download a high-resolution image of any Mecha or Pilot that you own. This is a great way to save and share your favorite creations outside of the game.
            </p>
             <ul>
                <li><strong>How to Download:</strong> Navigate to your <Link href="/my-mechas" className="hover:text-primary underline">Hangar</Link> or <Link href="/my-pilots" className="hover:text-primary underline">Roster</Link>. When you hover your mouse over a card that you own, a small <Download size={16} className="inline-block" /> icon will appear. Click it.</li>
                <li><strong>Cost:</strong> Each download costs <strong className="text-foreground">1 VSD Lite</strong>. This small fee supports the platform. A confirmation modal will appear asking you to approve the transaction.</li>
                <li><strong>What you get:</strong> After confirming, the highest quality image available for that asset will open in a new tab, where you can save it directly to your device.</li>
            </ul>
        </GuideSection>

        <GuideSection id="the-art-of-the-hangar-customization-economic-strategy" icon={<Wrench className="h-6 w-6 text-primary" />} title="The Art of the Hangar: Customization & Economic Strategy">
            <p>
                Simply owning a Mecha is just the first step. True legends of the HyperForge master the art of enhancing and leveraging their assets. Customization is not just about looks—it's about gaining a competitive edge and participating in the game's vibrant <Link href="/order" className="hover:text-primary underline">economy</Link>.
            </p>
            <h3 className="font-headline text-2xl text-accent !mt-6">Why Customize?</h3>
            <ul>
                <li><strong>Gain a Combat Advantage:</strong> A well-piloted, properly enhanced Mecha will outperform a base model every time.</li>
                <li><strong>Increase Market Value:</strong> Every enhancement and battle record increases a Mecha's intrinsic worth, making it more valuable on the open market.</li>
                <li><strong>Unlock Economic Potential:</strong> Only premium, 'Minted' Mechas can be sold, turning your hangar into a source of income.</li>
                <li><strong>Personal Expression:</strong> A fully customized Mecha, from its AI-generated design to its assigned pilot, is a unique expression of your strategic style.</li>
            </ul>
            <h3 className="font-headline text-2xl text-accent !mt-6">Methods of Enhancement</h3>
            <ul>
                <li>
                    <strong>Pilot Assignment:</strong> This is your first and most fundamental customization. Each pilot provides a specific stat boost (e.g., +10 Power, +5 Armor). Assigning a pilot whose boost complements your Mecha's strengths (or covers its weaknesses) is a key strategic decision. Manage assignments from your Mecha's detail page in the <Link href="/my-mechas" className="hover:text-primary underline">Hangar</Link>.
                </li>
                <li>
                    <strong>NFT Minting (Premium Customization):</strong> This is how you turn a standard Mecha into a premium, blockchain-ready asset. To do this, a Mecha must be 'Rare' tier or higher. The benefits are significant:
                    <ul>
                        <li><strong className="text-foreground">Permanent Stat Boost:</strong> Minting grants a permanent <strong className="text-foreground">+7 to Power and +7 to Armor</strong>.</li>
                        <li><strong className="text-foreground">Enables Trading:</strong> Only <strong className="text-foreground">MINTED</strong> Mechas can be sold on the public <Link href="/order" className="hover:text-primary underline">Marketplace</Link> or traded for high value. It's the key to unlocking your asset's economic potential.</li>
                    </ul>
                </li>
            </ul>
            <h3 className="font-headline text-2xl text-accent !mt-6">Economic Pathways: Trading & Selling</h3>
            <ul>
                <li><strong><Link href="/order" className="hover:text-primary underline">Public Marketplace</Link>:</strong> Once a Mecha is minted, you can list it on the marketplace for any price you choose. This is the primary way to sell your assets to the entire player base.</li>
                <li><strong><Link href="/trades" className="hover:text-primary underline">Peer-to-Peer (P2P) Trading</Link>:</strong> For any Mecha (minted or not) that is <strong className="text-foreground">not</strong> currently listed for sale, you can make a direct, private offer to its owner via the 'Make an Offer' button. You can also build complex trades involving multiple Mechas and VSD from the Trades page. A 7% platform fee applies to the total VSD value of successful P2P trades.</li>
                <li><strong><Link href="/auction" className="hover:text-primary underline">Auction House (Coming Soon)</Link>:</strong> The most exclusive and rare Mechas, including one-of-a-kind "Founder's Legacy" items, will be sold here. This will be a live bidding environment where the highest bidder wins, representing the pinnacle of Mecha acquisition.</li>
            </ul>
        </GuideSection>
        
         <GuideSection id="experimental-arena" icon={<Swords className="h-6 w-6 text-primary" />} title="The Experimental Arena">
            <p>
               The <Link href="/arena" className="hover:text-primary underline">Experimental Arena</Link> is your sandbox for the future of MechaSoul. Here, we test cutting-edge features powered by AI. Currently, you can:
            </p>
             <ul>
                <li><strong>Generate Instant Battle Animations:</strong> Select two of your own Mechas from your Hangar. The AI will generate a unique, short, cinematic video of them fighting, with a randomly chosen victor.</li>
                <li><strong>This is a proof-of-concept.</strong> Video generation is a slow and computationally expensive process. This feature is for demonstration and entertainment purposes and is subject to change.</li>
            </ul>
        </GuideSection>

        <GuideSection id="battle-replays" icon={<HistoryIcon className="h-6 w-6 text-primary" />} title="Battle Replays">
            <p>
               Every battle on the platform is recorded in the <Link href="/replays" className="hover:text-primary underline">Battle Replays</Link> log. This feature allows you to:
            </p>
             <ul>
                <li><strong>Review Outcomes:</strong> See a public log of recent fights, including the participants and the victor.</li>
                <li><strong>Generate Cinematic Replays:</strong> For any battle you participated in, you can spend <strong className="text-foreground">10 VSD Lite</strong> to have our AI generate a full cinematic video of the battle, based on the actual outcome. It's the ultimate way to immortalize your victories.</li>
            </ul>
        </GuideSection>

        <GuideSection id="qr-code-integration-scan-battle" icon={<QrCode className="h-6 w-6 text-primary" />} title="QR Integration: Scan & Battle">
            <p>
                Every Mecha has a unique QR code. This system bridges the gap between the digital and real world, creating interactive gameplay opportunities.
            </p>
             <ul>
                <li><strong>View Profiles:</strong> Scanning a Mecha's QR code (e.g., from another player's screen) will take you directly to its public profile page.</li>
                <li><strong>Initiate Challenges:</strong> In the <Link href="/battle" className="hover:text-primary underline">Battle Hub</Link>, you can use the scanner to load an opponent instantly by scanning their Mecha's QR code, making it easy to challenge friends or rivals.</li>
            </ul>
        </GuideSection>
        
        <GuideSection id="audio-immersion-ai-generated-sound" icon={<Volume2 className="h-6 w-6 text-primary" />} title="Audio Immersion: AI-Generated Sound">
            <p>
               Bring your assets to life with unique audio generated by AI. This feature adds a layer of personality and immersion to your collection.
            </p>
             <ul>
                <li><strong>Pilot Narratives:</strong> From a pilot's detail page in the <Link href="/my-pilots" className="hover:text-primary underline">Roster</Link>, you can generate a unique, first-person narrative monologue. The AI creates a short speech reflecting the pilot's personality and backstory, then synthesizes it into playable audio with a fitting voice.</li>
                <li><strong>Mecha SFX:</strong> You can generate a custom sound effect for your Mecha's weapon vocalizations from its detail page in the <Link href="/my-mechas" className="hover:text-primary underline">Hangar</Link>, making each one sound as unique as it looks.</li>
            </ul>
        </GuideSection>

        <GuideSection id="the-marketplace-p2p-trading" icon={<CandlestickChart className="h-6 w-6 text-primary" />} title="The Marketplace & P2P Trading">
            <p>
                This is your training ground for understanding market dynamics.
            </p>
             <ul>
                <li><strong><Link href="/order" className="hover:text-primary underline">Marketplace</Link>:</strong> List any of your <strong className="text-foreground">MINTED</strong> Mechas for sale. You set the price in VSD Lite.</li>
                <li><strong><Link href="/trades" className="hover:text-primary underline">Peer-to-Peer (P2P) Trading</Link>:</strong> For any Mecha <strong className="text-foreground">not</strong> on the marketplace, you can make a direct offer to its owner. You can build complex trades involving multiple assets and add a personal note. Manage your offers on the <Link href="/trades" className="hover:text-primary underline">'Trades'</Link> page. A <strong className="text-foreground">7%</strong> platform fee is applied to the total VSD value of a successful trade.</li>
            </ul>
        </GuideSection>

        <GuideSection id="nft-minting-premium-status" icon={<ShieldCheck className="h-6 w-6 text-primary" />} title="NFT Minting: Premium Status">
            <p>
                Minting simulates turning your in-game Mecha into a unique, verifiable digital asset (an NFT). Only Mechas of 'Rare' or higher tier can be minted.
            </p>
             <ul>
                <li><strong>Benefits:</strong> Minting provides a permanent stat boost (<strong className="text-foreground">+7 Power, +7 Armor</strong>). More importantly, <strong className="text-foreground">only minted Mechas can be sold on the <Link href="/order" className="hover:text-primary underline">Marketplace</Link>.</strong></li>
                <li><strong>The Process:</strong> Minting costs <strong className="text-foreground">2 VSD Lite</strong>. You must have a crypto wallet linked in your <Link href="/profile" className="hover:text-primary underline">profile</Link>.</li>
            </ul>
        </GuideSection>
        
        <GuideSection id="economy-vsd-vs-vsd-lite" icon={<Coins className="h-6 w-6 text-primary" />} title="Economy: VSD vs. VSD Lite">
            <p>
                The game uses a dual-token system to provide a safe and educational economic experience. See the <Link href="/faq" className="hover:text-primary underline">FAQ</Link> for more details.
            </p>
             <ul>
                <li><strong>VSD Lite:</strong> This is the <strong className="text-foreground">in-game, simulated currency</strong>. You earn it and spend it for all activities inside MechaSoul. It has no real-world value.</li>
                 <li><strong>VSD (Virtual System Dollar):</strong> This is the <strong className="text-accent">official, real-world ERC-20 token</strong> of the VSD Network. The long-term vision is to integrate the real VSD token.</li>
            </ul>
        </GuideSection>

        <GuideSection id="scrapping-asset-liquidation" icon={<Trash2 className="h-6 w-6 text-primary" />} title="Scrapping: Asset Liquidation">
            <p>
               Don't want a Mecha anymore? You can "scrap" it from its detail page in your <Link href="/my-mechas" className="hover:text-primary underline">Hangar</Link>. This action is irreversible. 
            </p>
             <ul>
                <li><strong>The Return:</strong> When you scrap a Mecha, you instantly receive <strong className="text-foreground">30%</strong> of its current Market Value in VSD Lite.</li>
                <li><strong>Restriction:</strong> You cannot scrap a Mecha that is currently listed for sale.</li>
            </ul>
        </GuideSection>
        
         <GuideSection id="daily-bounty-a-chance-for-glory" icon={<Gift className="h-6 w-6 text-primary" />} title="Daily Bounty: A Chance for Glory">
            <p>
                The Daily Bounty is a mini-game that rewards consistent play. Once per day, you can spend <strong className="text-foreground">10 VSD Lite</strong> to "Hunt for a Bounty."
            </p>
             <ul>
                <li><strong>Prizes:</strong> You have a chance to win a variety of prizes, including a large sum of VSD Lite or even a completely new, randomly generated Mecha.</li>
                <li><strong>Daily Reset:</strong> The bounty can be claimed once every 24 hours.</li>
            </ul>
        </GuideSection>

        <GuideSection id="the-championship-path-to-glory" icon={<Trophy className="h-6 w-6 text-primary" />} title="The Championship: Path to Glory">
            <p>
               The ultimate goal for competitive players. The <Link href="/championship" className="hover:text-primary underline">Championship leaderboard</Link> ranks every player based on the total combined Market Value of all Mechas they own.
            </p>
             <ul>
                <li><strong>Climbing the Ranks:</strong> To rise on the leaderboard, you must increase your collection's total value by winning battles or forging rare Mechas.</li>
                <li><strong>Tiers:</strong> As your total value increases, you will ascend through different tiers, from Bronze to the coveted Oni Class.</li>
            </ul>
        </GuideSection>
      </div>

    </div>
  );
}
