
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, Sparkles } from 'lucide-react';
// generateMechaDesign action will now call the non-AI placeholder version
import { generateMechaDesign } from '@/lib/actions'; 
import type { GenerateMechaBotOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

interface RandomForgeSectionProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

// Random prompts are not used for generation logic anymore but kept for flavor if needed
const randomPrompts = [
  "A bulky, heavily armored Juggernaut Mecha resembling a futuristic battle tank, with twin plasma cannons and reinforced treads, GITS anime style.",
  "An agile Scout Mecha designed like a sleek fighter jet with transformable wings, advanced sensor arrays, and energy daggers, GITS anime style.",
];

const mechaClasses = ['Juggernaut', 'Scout', 'Aetherblade', 'Sniper', 'Infiltrator', 'Artillery', 'Support', 'Titan', 'Drone Swarm', 'Quadruped'];

// Rarity generation is simplified for non-AI
const rarities: Mecha['rarity'][] = ['Common', 'Rare', 'Epic'];

function getRandomRarity(): Mecha['rarity'] {
  return rarities[Math.floor(Math.random() * rarities.length)];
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
        // The designPrompt for random generation can be generic as AI is offline
        const result: GenerateMechaBotOutput = await generateMechaDesign({
          designPrompt: "Randomly generated unit specifications (AI Offline).",
        });

        const mechaId = `random-mecha-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        const rarity = getRandomRarity(); // Simplified rarity for placeholders
        const newMecha: Mecha = {
          id: mechaId,
          name: result.botName, // Will be a placeholder name like "MechUnit-XXXXX"
          coreClass: mechaClasses[Math.floor(Math.random() * mechaClasses.length)],
          rarity: rarity,
          description: `A standard issue ${rarity} ${result.botName}. AI systems for unique generation are offline.`,
          backstory: "Assembled from standard parts with AI systems offline.",
          designPhilosophy: "Standard operational parameters.",
          imageUrl: result.botImage, // This will be a placehold.co URL
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
           stats: {
            power: Math.floor(Math.random() * 30) + 20, // Slightly lower base for random
            armor: Math.floor(Math.random() * 30) + 20,
            speed: Math.floor(Math.random() * 30) + 20,
            syncRate: Math.floor(Math.random() * 30) + 20,
            luck: Math.floor(Math.random() * 30) + 20,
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

        onMechaGenerated(newMecha);
        toast({
          title: "Random Placeholder Mecha Assembled!",
          description: `${newMecha.name} (${newMecha.rarity}) is ready. AI systems are offline.`,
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
          Random Assembly (AI Offline)
        </CardTitle>
        <CardDescription>
          Assemble a Mecha with random standard parts. Cost: <span className="font-bold text-accent">1 VSD</span> (Reduced).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-accent/10 flex items-center justify-center border-4 border-accent/30 shadow-inner">
          <Sparkles className="h-16 w-16 text-accent opacity-70" />
        </div>
        <p className="text-muted-foreground text-sm">
          Receive a standard Mecha unit. AI-driven unique generation is currently offline.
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
          Assemble Random Mecha
          <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full border border-white/50" data-ai-hint="token currency" />
        </Button>
      </CardContent>
    </Card>
  );
}
