
"use client";

import { PageTitle } from '@/components/game/PageTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Lightbulb, Brain, TrendingUp, Puzzle, ShieldCheck, Users, Bot, Gamepad2, CandlestickChart, Sparkles, AlertTriangle } from 'lucide-react';
import { ImagePlaceholder } from '@/components/game/ImagePlaceholder';
import Link from 'next/link';

const KataCard = ({ icon, title, description, children }: { icon: React.ReactNode, title: string, description: string, children: React.ReactNode }) => (
  <Card className="bg-card/80 backdrop-blur-md border-primary/20">
    <CardHeader>
      <div className="flex items-center gap-3 mb-2">
        <div className="bg-primary/10 p-2 rounded-lg text-primary">{icon}</div>
        <CardTitle className="font-headline text-2xl text-primary">{title}</CardTitle>
      </div>
      <CardDescription className="text-md">{description}</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4 text-muted-foreground">
      {children}
    </CardContent>
  </Card>
);


export default function HiddenAgendaPage() {
  return (
    <div className="space-y-12">
      <PageTitle
        title="The MechaSoul Dojo"
        subtitle="Paint the Fence. Wax the Car. Forge the Mecha. Uncover the Hidden Lessons."
        icon={<Lightbulb size={36} />}
      />

      <section className="space-y-8 max-w-5xl mx-auto">
        <Card className="bg-card/70 backdrop-blur-sm shadow-xl text-center">
          <CardHeader>
            <CardTitle className="font-headline text-3xl text-accent">The 'Karate Kid' Principle</CardTitle>
          </CardHeader>
          <CardContent className="prose prose-invert prose-lg max-w-none text-muted-foreground">
            <p>
              Remember "The Karate Kid"? Daniel thought he was just doing chores—painting a fence, waxing a car. In reality, he was mastering the fundamental blocks of karate. MechaSoul is built on this same principle.
            </p>
            <p className="font-semibold text-foreground">
              While you are playing a game, you are unknowingly training for the future. Each "kata" below reveals the real-world skill you are mastering.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-10 pt-8">
            <KataCard
                icon={<Sparkles size={24} />}
                title="Kata 1: The Forge"
                description="The Lesson of AI Collaboration"
            >
                <div className="grid md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-2">
                      <p>
                        When you use the Custom Forge, you're not just creating a Mecha; you're learning to <strong className="text-foreground">communicate with a generative AI</strong>.
                      </p>
                      <p>
                        Crafting the perfect prompt—balancing descriptive language with clear instructions—is a critical skill in a world where AI is becoming a creative and professional partner. You are mastering prompt engineering without even realizing it.
                      </p>
                    </div>
                    <ImagePlaceholder iconType="bot" dataAiHint="AI creation" aspectRatio="aspect-video" className="rounded-lg shadow-md" />
                </div>
            </KataCard>
            
            <KataCard
                icon={<CandlestickChart size={24} />}
                title="Kata 2: The Marketplace & P2P Trades"
                description="The Lesson of Market Dynamics"
            >
                <div className="grid md:grid-cols-2 gap-6 items-center">
                     <ImagePlaceholder iconType="trophy" dataAiHint="marketplace economics" aspectRatio="aspect-video" className="rounded-lg shadow-md order-last md:order-first" />
                    <div className="space-y-2">
                      <p>
                        Listing your Mecha for sale, or making a direct P2P offer, feels like a game. But you're actually engaging with core financial concepts:
                      </p>
                       <ul className="list-disc list-inside space-y-2 pl-2">
                          <li><strong className="text-foreground">Asset Valuation & Negotiation:</strong> What's a fair price? When you make a P2P offer, you're learning to value an asset and negotiate its price directly.</li>
                          <li><strong className="text-foreground">Supply & Demand:</strong> You see how the availability of certain Mecha types or rarities affects their price on the open market and influences private offers.</li>
                          <li><strong className="text-foreground">Risk & Reward:</strong> Do you sell now for a quick profit or hold for a potentially higher value later? Do you accept a P2P offer or wait for a better one?</li>
                        </ul>
                    </div>
                </div>
            </KataCard>

            <KataCard
                icon={<ShieldCheck size={24} />}
                title="Kata 3: Minting & VSD"
                description="The Lesson of Digital Ownership"
            >
                <div className="grid md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-2">
                        <p>
                            When you "mint" a Mecha or use VSD Lite tokens, you're interacting with the fundamental ideas behind cryptocurrency and NFTs, but in a safe, simulated environment.
                        </p>
                        <ul className="list-disc list-inside space-y-2 pl-2">
                            <li><strong className="text-foreground">Tokenomics 101:</strong> You use <strong className="text-accent">VSD Lite</strong> as a utility token to perform actions, understanding how a digital currency powers an ecosystem. This is a sandbox for understanding how a real on-chain token, like the official <strong className="text-primary">VSD</strong>, works.</li>
                            <li><strong className="text-foreground">Digital Scarcity & Premium Assets:</strong> You learn that minting makes an asset a premium 'NFT' version with better stats, differentiating it from standard units and making it more valuable and sellable.</li>
                        </ul>
                    </div>
                    <ImagePlaceholder iconType="qr-code" dataAiHint="digital asset" aspectRatio="aspect-video" className="rounded-lg shadow-md" />
                </div>
            </KataCard>
            
            <KataCard
                icon={<Gamepad2 size={24} />}
                title="Kata 4: The Battle Hub"
                description="The Lesson of Strategy & Data"
            >
                 <div className="grid md:grid-cols-2 gap-6 items-center">
                     <ImagePlaceholder iconType="users" dataAiHint="strategy data" aspectRatio="aspect-video" className="rounded-lg shadow-md order-last md:order-first" />
                    <div className="space-y-2">
                      <p>
                        Every battle is a lesson in strategy. You're not just clicking buttons; you are:
                      </p>
                       <ul className="list-disc list-inside space-y-2 pl-2">
                          <li><strong className="text-foreground">Analyzing Data:</strong> Comparing your Mecha's stats against an opponent's to predict outcomes.</li>
                          <li><strong className="text-foreground">Optimizing Assets:</strong> Realizing that assigning the right Pilot (with the right stat boost) can turn a loss into a win.</li>
                          <li><strong className="text-foreground">Long-Term Growth:</strong> Understanding that even losses increase your Mecha's market value, teaching the principle of learning from failure.</li>
                        </ul>
                    </div>
                </div>
            </KataCard>
        </div>

        <div className="text-center pt-16">
          <h2 className="font-headline text-3xl font-semibold mb-4 text-primary">The Tournament: Applying Your Skills</h2>
          <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
            The "chores" are over. You've painted the fence and waxed the car. Now you realize you know karate. The skills you've learned—AI collaboration, economic strategy, digital asset management, and data analysis—are no longer just for a game. They are essential tools for the modern world.
          </p>
           <p className="text-lg text-muted-foreground mb-6 max-w-3xl mx-auto">
            MechaSoul's hidden agenda is to make learning these complex subjects intuitive and fun. It's education disguised as entertainment.
          </p>
          <div className="flex justify-center gap-4">
            <Users size={40} className="text-primary" />
            <Brain size={40} className="text-accent" />
            <TrendingUp size={40} className="text-green-400" />
          </div>
        </div>
      </section>
    </div>
  );
}
