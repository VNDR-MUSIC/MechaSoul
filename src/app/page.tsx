import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Gamepad2, Trophy, QrCode, Zap, Users } from 'lucide-react';
import Image from 'next/image';

const features = [
  {
    icon: <Sparkles className="h-8 w-8 text-accent" />,
    title: 'Mecha Forge',
    description: 'Generate unique Mecha Bots with AI or custom design your ultimate warrior.',
    link: '/forge',
  },
  {
    icon: <QrCode className="h-8 w-8 text-accent" />,
    title: 'QR Battle Engine',
    description: 'Scan Mechas to view profiles, initiate battles, and unlock exclusive content.',
    link: '/battle',
  },
  {
    icon: <Trophy className="h-8 w-8 text-accent" />,
    title: 'Championship System',
    description: 'Climb the ranks on the live Championship Board and win legendary prizes.',
    link: '/championship',
  },
  {
    icon: <Zap className="h-8 w-8 text-accent" />,
    title: 'NFT Minting',
    description: 'Optionally mint your Mechas as NFTs for true ownership and market trading.',
    link: '/my-mechas',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center text-center space-y-12 py-8 md:py-16">
      <section className="w-full max-w-4xl mx-auto animate-fadeIn">
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
          MECHA SOUL
        </h1>
        <h2 className="font-headline text-3xl md:text-5xl font-semibold mt-2 text-primary">
          HyperForge Protocol
        </h2>
        <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
          Build. Battle. Ascend. Dive into the next evolution of collectible battle games. Forge your destiny with AI-powered Mechas, blockchain ownership, and immersive gameplay.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
            <Link href="/forge">Forge Your Mecha <Sparkles className="ml-2 h-5 w-5" /></Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-accent text-accent hover:bg-accent hover:text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
            <Link href="/championship">View Rankings <Trophy className="ml-2 h-5 w-5" /></Link>
          </Button>
        </div>
      </section>

      <section className="w-full max-w-5xl mx-auto animate-slideUp animation-delay-300">
         <Image 
            src="https://placehold.co/1200x600.png" 
            alt="Epic Mecha Battle Scene" 
            width={1200} 
            height={600} 
            className="rounded-xl shadow-2xl object-cover"
            data-ai-hint="mecha battle anime"
            priority
          />
      </section>

      <section className="w-full max-w-6xl mx-auto pt-12 animate-slideUp animation-delay-600">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-12">Core Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="bg-card/80 backdrop-blur-sm hover:shadow-accent/20 hover:shadow-lg transition-shadow duration-300 flex flex-col">
              <CardHeader className="items-center">
                {feature.icon}
                <CardTitle className="mt-4 text-2xl font-headline">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <CardDescription className="text-muted-foreground text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
              <div className="p-6 pt-0">
                <Button asChild variant="link" className="text-accent p-0 h-auto">
                  <Link href={feature.link}>Learn More &rarr;</Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="w-full max-w-4xl mx-auto py-16 animate-fadeIn animation-delay-900">
        <h3 className="font-headline text-3xl md:text-4xl font-semibold mb-6">Join the Revolution</h3>
        <p className="text-lg text-muted-foreground mb-8">
          Connect your wallet, start forging your Mecha army, and prepare for epic battles. The HyperForge Protocol awaits your command.
        </p>
        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg transform hover:scale-105 transition-transform duration-200">
          <Link href="/forge">Get Started Now</Link>
        </Button>
      </section>
    </div>
  );
}
