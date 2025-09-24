
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen, Bot, Sparkles, Gamepad2, CandlestickChart, Handshake, ShieldCheck, Trophy, Trash2, Info, UserPlus, QrCode, Volume2, Coins, Gift } from 'lucide-react';
import Link from 'next/link';

const GuideSection = ({ icon, title, children }: { icon: React.ReactNode, title: string, children: React.ReactNode }) => (
    <div className="space-y-4 border-l-4 border-primary pl-6 py-4 relative">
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
        title="The MechaLM Bible"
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
            This entire Bible is the source material for the in-game chatbot, Symbi. For quick questions or interactive guidance, use the chat icon in the bottom right corner of your screen!
          </p>
        </CardContent>
      </Card>
      
      <div className="space-y-16">
        <GuideSection icon={<Sparkles className="h-6 w-6 text-primary" />} title="The Forge: Mecha Creation">
            <p>
                The Forge is the heart of the game, where you bring Mechas to life. You have two main options, both costing VSD Lite:
            </p>
            <ul>
                <li><strong>Random Generation (Cost: 3 VSD Lite):</strong> For a low cost, the AI will generate a Mecha with completely random attributes, appearance, and backstory. It's a game of chance—you might get a common unit or a legendary one!</li>
                <li><strong>Custom Design (Cost: 7 VSD Lite):</strong> For a higher cost, you take control. You provide the AI with a detailed text prompt describing your ideal Mecha. The more descriptive you are—mentioning colors, shapes, personality, weapon types—the closer the AI will get to your vision. This is the path to creating truly unique, personalized assets.</li>
            </ul>
        </GuideSection>
        
        <GuideSection icon={<UserPlus className="h-6 w-6 text-primary" />} title="The Hangar: Pilot Recruitment">
            <p>
                A Mecha is only as good as its pilot. The Pilot Hangar, accessible via the Forge page, is where you recruit skilled individuals to command your roster.
            </p>
            <ul>
                <li><strong>Random Recruitment (Cost: 1 VSD Lite):</strong> For a minimal cost, you can put out a general call. The AI will generate a random pilot with a unique backstory, trait, and stat boost specialty.</li>
                <li><strong>Custom Design (Cost: 3 VSD Lite):</strong> Describe your ideal ace. Specify their personality, species, gender, or background, and the AI will create a pilot that fits your description, complete with a fitting stat boost.</li>
                <li><strong>Assigning Pilots:</strong> Once recruited, you can assign a pilot to any of your Mechas from the Mecha's detail page. This applies their unique stat boost, enhancing performance in battle. Pilots assigned to one Mecha go on a 24-hour cooldown before they can be assigned to a different Mecha.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<Gamepad2 className="h-6 w-6 text-primary" />} title="The Battle Hub: Proving Ground">
            <p>
                The Battle Hub is where you test your Mecha's might and increase its value. You can engage in simulated combat against two types of opponents:
            </p>
             <ul>
                <li><strong>HyperForge Sentinels:</strong> These are AI-controlled practice bots. Fighting them is a great way to learn the ropes. Practice battles do not affect your Mecha's Market Value.</li>
                <li><strong>Other Players' Mechas:</strong> Challenge any Mecha in the game by loading their Serial # or by scanning their QR code. Every battle, win or lose, increases your Mecha's Market Value (Victory grants +10, a Draw grants +5, and a Defeat grants +2). This value is crucial for climbing the ranks.</li>
            </ul>
        </GuideSection>
        
        <GuideSection icon={<QrCode className="h-6 w-6 text-primary" />} title="QR Integration: Scan & Battle">
            <p>
                Every Mecha has a unique QR code. This system bridges the gap between the digital and real world, creating interactive gameplay opportunities.
            </p>
             <ul>
                <li><strong>View Profiles:</strong> Scanning a Mecha's QR code (e.g., from another player's screen) will take you directly to its public profile page.</li>
                <li><strong>Initiate Challenges:</strong> In the Battle Hub, you can use the scanner to load an opponent instantly by scanning their Mecha's QR code, making it easy to challenge friends or rivals.</li>
            </ul>
        </GuideSection>
        
        <GuideSection icon={<Volume2 className="h-6 w-6 text-primary" />} title="Audio Immersion: AI-Generated Sound">
            <p>
               Bring your assets to life with unique audio generated by AI. This feature adds a layer of personality and immersion to your collection.
            </p>
             <ul>
                <li><strong>Pilot Narratives:</strong> From a pilot's detail page, you can generate a unique, first-person narrative monologue. The AI creates a short speech reflecting the pilot's personality and backstory, then synthesizes it into playable audio with a fitting voice.</li>
                <li><strong>Mecha SFX:</strong> You can generate a custom sound effect for your Mecha's weapon vocalizations, making each one sound as unique as it looks.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<CandlestickChart className="h-6 w-6 text-primary" />} title="The Marketplace: Economy 101">
            <p>
                The Marketplace is a live exchange where you can buy and sell MINTED Mechas. This is your training ground for understanding market dynamics like supply and demand.
            </p>
             <ul>
                <li><strong>Listing an Asset:</strong> From a Mecha's detail page, if it's minted and you are the owner, you can set a price in VSD Lite and list it for sale.</li>
                <li><strong>Buying an Asset:</strong> Browse the listings and purchase any Mecha you can afford. The ownership will be transferred to you instantly. A small platform fee is included in transactions to simulate real-world market costs.</li>
            </ul>
        </GuideSection>
        
         <GuideSection icon={<Handshake className="h-6 w-6 text-primary" />} title="Peer-to-Peer (P2P) Trading">
            <p>
                Want to acquire a Mecha that isn't for sale? You can make a direct P2P offer to the owner. This system allows for more complex bartering, including Mecha-for-Mecha trades. A 7% platform fee is applied to the VSD value of the trade.
            </p>
             <ul>
                <li><strong>Making an Offer:</strong> On any Mecha's detail page (that isn't listed on the marketplace), you can click "Make an Offer" to propose a price. The owner will be notified and can accept, reject, or ignore your offer.</li>
                <li><strong>Managing Trades:</strong> The <Link href="/trades" className="underline hover:text-accent">Trades Page</Link> is your hub for managing all P2P offers. You can view incoming offers (to accept or reject) and outgoing offers (which you can cancel before they are accepted).</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<ShieldCheck className="h-6 w-6 text-primary" />} title="NFT Minting: Premium Status">
            <p>
                Minting simulates the process of turning your in-game Mecha into a unique, verifiable digital asset (an NFT) on a blockchain. In MechaSoul, only Mechas of 'Rare' or higher tier can be minted.
            </p>
             <ul>
                <li><strong>Benefits:</strong> Minting provides a permanent stat boost to your Mecha (+7 Power, +7 Armor). More importantly, <strong className="text-foreground">only minted Mechas can be sold on the marketplace.</strong></li>
                <li><strong>The Process (Cost: 2 VSD Lite):</strong> Minting costs a small VSD Lite fee. From the Mecha's detail page, you can initiate the (simulated) minting process, which will assign it a unique Token ID and other blockchain-related data. You must have a crypto wallet linked to your profile to do this.</li>
            </ul>
        </GuideSection>
        
        <GuideSection icon={<Coins className="h-6 w-6 text-primary" />} title="Economy: VSD vs. VSD Lite">
            <p>
                The game uses a dual-token system to provide a safe and educational economic experience.
            </p>
             <ul>
                <li><strong>VSD Lite:</strong> This is the <strong className="text-foreground">in-game, simulated currency</strong>. You earn it and spend it for all activities inside MechaSoul. It has no real-world value and is your training ground for digital economies.</li>
                 <li><strong>VSD (Virtual System Dollar):</strong> This is the <strong className="text-accent">official, real-world ERC-20 token</strong> of the VSD Network. While MechaSoul currently uses VSD Lite for gameplay, the long-term vision is to integrate the real VSD token, allowing for true on-chain ownership and trading. Linking your wallet is the first step toward this future.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<Trash2 className="h-6 w-6 text-primary" />} title="Scrapping: Asset Liquidation">
            <p>
               Don't want a Mecha anymore? You can "scrap" it from its detail page. This action is irreversible and permanently deletes the Mecha from your hangar. 
            </p>
             <ul>
                <li><strong>The Return:</strong> When you scrap a Mecha, you are instantly credited with 30% of its current Market Value in VSD Lite. This is a quick way to liquidate an unwanted asset to fund a new forge attempt or a marketplace purchase.</li>
                <li><strong>Restriction:</strong> You cannot scrap a Mecha that is currently listed for sale on the marketplace.</li>
            </ul>
        </GuideSection>
        
         <GuideSection icon={<Gift className="h-6 w-6 text-primary" />} title="Daily Bounty: A Chance for Glory">
            <p>
                The Daily Bounty is a mini-game that rewards consistent play. Once per day, you can spend a small amount of VSD Lite (currently 10) to "Hunt for a Bounty."
            </p>
             <ul>
                <li><strong>Prizes:</strong> You have a chance to win a variety of prizes, including a large sum of VSD Lite or even a completely new, randomly generated Mecha added directly to your hangar!</li>
                <li><strong>Daily Reset:</strong> The bounty can be claimed once every 24 hours. It's a great way to potentially grow your collection or boost your funds.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<Trophy className="h-6 w-6 text-primary" />} title="The Championship: Path to Glory">
            <p>
               The ultimate goal for competitive players. The Championship leaderboard ranks every player in the game based on one key metric: the total combined Market Value of all Mechas they own.
            </p>
             <ul>
                <li><strong>Climbing the Ranks:</strong> To rise on the leaderboard, you must increase your collection's total value. This is achieved by winning battles, which gives the biggest value boost, but even losing battles grants a small increase. Forging rare and powerful Mechas also starts them with a higher base value.</li>
                <li><strong>Tiers:</strong> As your total value increases, you will ascend through different tiers, from Bronze to the coveted Oni Class, signaling your status as an elite player.</li>
            </ul>
        </GuideSection>
      </div>

    </div>
  );

    