
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen, Bot, Sparkles, Gamepad2, CandlestickChart, Handshake, ShieldCheck, Trophy, Trash2, Info } from 'lucide-react';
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
        <GuideSection icon={<Sparkles className="h-6 w-6 text-primary" />} title="The Forge: Creation">
            <p>
                The Forge is the heart of the game, where you bring Mechas and Pilots to life. You have two main options, both costing VSD Lite:
            </p>
            <ul>
                <li><strong>Random Generation/Recruitment:</strong> For a low cost, the AI will generate a Mecha or recruit a Pilot with completely random attributes, appearance, and backstory. It's a game of chance—you might get a common unit or a legendary one!</li>
                <li><strong>Custom Design:</strong> For a higher cost, you take control. You provide the AI with a detailed text prompt describing your ideal Mecha or Pilot. The more descriptive you are—mentioning colors, shapes, personality, weapon types—the closer the AI will get to your vision. This is the path to creating truly unique, personalized assets.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<Gamepad2 className="h-6 w-6 text-primary" />} title="The Battle Hub: Proving Ground">
            <p>
                The Battle Hub is where you test your Mecha's might and increase its value. You can engage in simulated combat against two types of opponents:
            </p>
             <ul>
                <li><strong>HyperForge Sentinels:</strong> These are AI-controlled practice bots. Fighting them is a great way to learn the ropes without risk. These are practice battles and will not affect your Mecha's Market Value.</li>
                <li><strong>Other Players' Mechas:</strong> You can challenge any Mecha in the game by loading their Serial # or by scanning their QR code. Every battle, win or lose, increases your Mecha's Market Value, which is crucial for climbing the ranks.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<CandlestickChart className="h-6 w-6 text-primary" />} title="The Marketplace: Economy 101">
            <p>
                The Marketplace is a live exchange where you can buy and sell MINTED Mechas. This is your training ground for understanding market dynamics like supply and demand.
            </p>
             <ul>
                <li><strong>Listing an Asset:</strong> From a Mecha's detail page, if it's minted and you are the owner, you can set a price in VSD Lite and list it for sale.</li>
                <li><strong>Buying an Asset:</strong> Browse the listings and purchase any Mecha you can afford. The ownership will be transferred to you instantly. A small platform fee is deducted from the seller's proceeds on a successful sale.</li>
            </ul>
        </GuideSection>
        
         <GuideSection icon={<Handshake className="h-6 w-6 text-primary" />} title="Peer-to-Peer (P2P) Trading">
            <p>
                P2P Trading allows for more complex bartering beyond the simple buy/sell mechanics of the marketplace. You can propose direct trades with other players.
            </p>
             <ul>
                <li><strong>Making an Offer:</strong> On any Mecha's detail page that is NOT listed on the marketplace, you can click "Make an Offer". This opens a screen where you can offer a combination of your VSD Lite and your own Mechas in exchange for theirs.</li>
                <li><strong>Managing Trades:</strong> The <Link href="/trades" className="underline hover:text-accent">Trades Page</Link> is your hub for managing all P2P offers. You can view incoming offers (to accept or reject) and outgoing offers (which you can cancel before they are accepted).</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<ShieldCheck className="h-6 w-6 text-primary" />} title="NFT Minting: Premium Status">
            <p>
                Minting simulates the process of turning your in-game Mecha into a unique, verifiable digital asset (an NFT) on a blockchain. In MechaSoul, only Mechas of 'Rare' or higher tier can be minted.
            </p>
             <ul>
                <li><strong>Benefits:</strong> Minting provides a permanent stat boost to your Mecha's Power and Armor. More importantly, <strong className="text-foreground">only minted Mechas can be sold on the marketplace.</strong></li>
                <li><strong>The Process:</strong> Minting costs a small VSD Lite fee. From the Mecha's detail page, you can initiate the (simulated) minting process, which will assign it a unique Token ID and other blockchain-related data.</li>
            </ul>
        </GuideSection>

        <GuideSection icon={<Trash2 className="h-6 w-6 text-primary" />} title="Scrapping: Asset Liquidation">
            <p>
               Don't want a Mecha anymore? You can "scrap" it. This action is irreversible and permanently deletes the Mecha from your hangar. 
            </p>
             <ul>
                <li><strong>The Return:</strong> When you scrap a Mecha, you are instantly credited with 30% of its current Market Value in VSD Lite. This is a quick way to liquidate an unwanted asset to fund a new forge attempt or a marketplace purchase.</li>
                <li><strong>Restriction:</strong> You cannot scrap a Mecha that is currently listed for sale on the marketplace.</li>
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
}
