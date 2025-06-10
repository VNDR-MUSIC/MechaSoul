
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, Sparkles } from 'lucide-react'; // Added Sparkles
import { generateMechaDesign } from '@/lib/actions';
import type { GenerateMechaBotOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

interface RandomForgeSectionProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

const randomPrompts = [
  "A bulky, heavily armored Juggernaut Mecha resembling a futuristic battle tank, with twin plasma cannons and reinforced treads, GITS anime style.",
  "An agile Scout Mecha designed like a sleek fighter jet with transformable wings, advanced sensor arrays, and energy daggers, GITS anime style.",
  "A colossal Titan-class Mecha, built for siege warfare, with massive shoulder-mounted artillery and a fortress-like torso, GITS anime style.",
  "A compact, spider-like Infiltrator Mecha with multiple optic sensors, capable of wall-climbing and deploying EMP charges, GITS anime style.",
  "A majestic Phoenix-themed Mecha with fiery energy wings, wielding a solar-powered lance, radiating intense heat, GITS anime style.",
  "A heavily-modified industrial Mecha, now a walking arsenal with salvaged weaponry, hydraulic claws, and a rugged, utilitarian look, GITS anime style.",
  "A tiny, insectoid Drone Mecha, designed for swarming tactics, equipped with a miniaturized laser and a surprisingly potent explosive charge, GITS anime style.",
  "A Quadrupedal Mecha resembling a mechanical wolf, built for speed and agility in rough terrain, with a railgun mounted on its back, GITS anime style.",
  "A Support Mecha with large shield generators, repair drones, and defensive particle barriers, designed to protect allies, GITS anime style.",
  "An Artillery Mecha shaped like a mobile rocket platform, capable of launching devastating long-range barrages, GITS anime style."
];

const mechaClasses = ['Juggernaut', 'Scout', 'Aetherblade', 'Sniper', 'Infiltrator', 'Artillery', 'Support', 'Titan', 'Drone Swarm', 'Quadruped'];

const raritiesWithWeights: { rarity: Mecha['rarity']; weight: number }[] = [
  { rarity: 'Common', weight: 40 },
  { rarity: 'Rare', weight: 30 },
  { rarity: 'Epic', weight: 15 },
  { rarity: 'Legendary', weight: 7 },
  { rarity: 'Mythic', weight: 3 },
  { rarity: 'Oni', weight: 1 },
];

function getRandomRarity(): Mecha['rarity'] {
  const totalWeight = raritiesWithWeights.reduce((sum, r) => sum + r.weight, 0);
  let randomNum = Math.random() * totalWeight;
  for (const item of raritiesWithWeights) {
    if (randomNum < item.weight) {
      return item.rarity;
    }
    randomNum -= item.weight;
  }
  return 'Common';
}

const getInitialMarketValueByRarity = (rarity: Mecha['rarity']): number => {
  switch (rarity) {
    case 'Common': return 50;
    case 'Rare': return 75;
    case 'Epic': return 120;
    case 'Legendary': return 200;
    case 'Mythic': return 300;
    case 'Oni': return 500;
    case "Founder's Legacy": return 250;
    default: return 50;
  }
};

const MAX_RECENT_FORGED_LOG = 7;

export function RandomForgeSection({ onMechaGenerated }: RandomForgeSectionProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleRandomForge = () => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const randomPrompt = randomPrompts[Math.floor(Math.random() * randomPrompts.length)];

        const result: GenerateMechaBotOutput = await generateMechaDesign({
          designPrompt: randomPrompt,
        });

        const mechaId = crypto.randomUUID(); // Reverted to crypto.randomUUID()
        const rarity = getRandomRarity();
        const newMecha: Mecha = {
          id: mechaId,
          name: result.botName,
          coreClass: mechaClasses[Math.floor(Math.random() * mechaClasses.length)],
          rarity: rarity,
          description: result.description || `A randomly generated ${rarity} ${result.botName}.`, // Fallback if description is missing
          backstory: result.backstory || "Its origins are a mystery of the HyperForge.", // Fallback
          designPhilosophy: result.designPhilosophy || "Crafted by chance and destiny.", // Fallback
          imageUrl: result.botImage,
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
           stats: {
            power: Math.floor(Math.random() * 50) + 30,
            armor: Math.floor(Math.random() * 50) + 30,
            speed: Math.floor(Math.random() * 50) + 30,
            syncRate: Math.floor(Math.random() * 50) + 30,
            luck: Math.floor(Math.random() * 50) + 30,
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
        };

        localStorage.setItem('lastForgedMecha', JSON.stringify(newMecha));

        let currentRecentlyForged: Mecha[] = [];
        const storedRecently = localStorage.getItem('recentlyForgedMechas');
        if (storedRecently) {
          try {
            currentRecentlyForged = JSON.parse(storedRecently) as Mecha[];
          } catch (e) { console.error("Error parsing recentlyForgedMechas from localStorage", e); }
        }
        currentRecentlyForged.unshift(newMecha);
        const uniqueRecentlyForged = currentRecentlyForged.filter((mecha, index, self) =>
          index === self.findIndex((m) => m.id === mecha.id)
        );
        const trimmedRecentlyForged = uniqueRecentlyForged.slice(0, MAX_RECENT_FORGED_LOG);
        localStorage.setItem('recentlyForgedMechas', JSON.stringify(trimmedRecentlyForged));

        if (['Epic', 'Legendary', 'Mythic', 'Oni', "Founder's Legacy"].includes(newMecha.rarity)) {
            localStorage.setItem('preferredMechaTokenIcon', JSON.stringify({ imageUrl: newMecha.imageUrl, name: newMecha.name }));
        }

        onMechaGenerated(newMecha);
        toast({
          title: "Random Mecha Generated!",
          description: `${newMecha.name} (${newMecha.rarity}) has arrived from the HyperForge.`,
        });
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Random Forge Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-accent/20 transition-shadow duration-300">
      <CardHeader className="pb-4">
        <CardTitle className="font-headline text-2xl flex items-center">
          <Dices className="mr-3 h-7 w-7 text-accent" />
          Random Generation
        </CardTitle>
        <CardDescription>
          Summon a Mecha with random traits and appearance. Cost: <span className="font-bold text-accent">7 VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-accent/10 flex items-center justify-center border-4 border-accent/30 shadow-inner">
          <Sparkles className="h-16 w-16 text-accent opacity-70" />
        </div>
        <p className="text-muted-foreground text-sm">
          Embrace the unknown! Let the HyperForge surprise you with a unique Mecha.
          Each creation comes with a distinct design, stats, and rarity, from Common to the legendary Oni class.
        </p>

        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive p-3 bg-destructive/10 rounded-md">
            <AlertTriangle className="h-5 w-5" />
            <p>{error}</p>
          </div>
        )}

        <Button
          onClick={handleRandomForge}
          size="lg"
          className="w-full text-lg py-7 bg-gradient-to-r from-accent via-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl hover:from-accent/90 hover:via-purple-600/90 hover:to-pink-600/90 transform hover:scale-105 transition-all duration-300"
          disabled={isForging}
        >
          {isForging ? (
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          ) : (
            <Dices className="mr-2 h-6 w-6" />
          )}
          Summon Random Mecha
          <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full border border-white/50" data-ai-hint="token currency" />
        </Button>
      </CardContent>
    </Card>
  );
}
