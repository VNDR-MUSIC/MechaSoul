
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, Sparkles } from 'lucide-react';
import { generateMechaDesign } from '@/lib/actions';
import type { GenerateMechaBotInput, GenerateMechaBotOutput as FlowOutput, Mecha } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { v4 as uuidv4 } from 'uuid';

interface RandomForgeSectionProps {
  onMechaGenerated: (mecha: Mecha) => void;
}

const randomPromptThemes = [
  "A nimble scout Mecha, built for speed and reconnaissance, GITS anime style.",
  "A heavily armored siege Mecha, designed to break enemy lines, GITS anime style.",
  "An elegant sniper Mecha, with advanced optics and energy camouflage, GITS anime style.",
  "A versatile all-rounder Mecha, balanced for various combat scenarios, GITS anime style.",
  "A mysterious, alien-tech inspired Mecha with bio-luminescent parts, GITS anime style."
];

const RECENTLY_FORGED_MECHAS_KEY = 'recentlyForgedMechas';
const ALL_MECHAS_STORAGE_KEY = 'mechasoul_allMechas';
const LAST_FORGED_MECHA_KEY = 'lastForgedMecha';
const MAX_RECENT_FORGED_LOG = 7;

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

const determineRarityFromAI = (description: string, designPhilosophy: string): Mecha['rarity'] => {
    const descLower = description.toLowerCase();
    const philosophyLower = designPhilosophy.toLowerCase();
    if (descLower.includes("prototype") || descLower.includes("experimental") || philosophyLower.includes("unstable power")) return 'Mythic';
    if (descLower.includes("legendary") || descLower.includes("ancient tech") || philosophyLower.includes("unparalleled")) return 'Legendary';
    if (descLower.includes("advanced alloy") || descLower.includes("elite unit") || philosophyLower.includes("superior design")) return 'Epic';
    if (descLower.includes("reinforced plating") || descLower.includes("veteran") || philosophyLower.includes("reliable")) return 'Rare';
    return 'Common';
};

const assignCoreClassFromAI = (description: string): string => {
    const descLower = description.toLowerCase();
    if (descLower.includes("heavy armor") || descLower.includes("tank") || descLower.includes("fortress")) return 'Juggernaut';
    if (descLower.includes("fast") || descLower.includes("agile") || descLower.includes("scout")) return 'Scout';
    if (descLower.includes("energy blade") || descLower.includes("swift strikes") || descLower.includes("close combat")) return 'Aetherblade';
    if (descLower.includes("long range") || descLower.includes("sniper") || descLower.includes("precision rifle")) return 'Sniper';
    if (descLower.includes("stealth") || descLower.includes("cloak") || descLower.includes("infiltrator")) return 'Infiltrator';
    if (descLower.includes("artillery") || descLower.includes("bombardment") || descLower.includes("missiles")) return 'Artillery';
    if (descLower.includes("support") || descLower.includes("repair") || descLower.includes("shielding allies")) return 'Support';
    return 'Versatile Frame';
};

const upsertItemInList = <T extends { id: string }>(item: T, list: T[]): T[] => {
  const existingIndex = list.findIndex(i => i.id === item.id);
  if (existingIndex > -1) {
    list[existingIndex] = item;
  } else {
    list.unshift(item);
  }
  return list;
};

export function RandomForgeSection({ onMechaGenerated }: RandomForgeSectionProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleRandomForge = () => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const randomTheme = randomPromptThemes[Math.floor(Math.random() * randomPromptThemes.length)];
        const input: GenerateMechaBotInput = {
          designPrompt: `Generate a random Mecha based on the theme: "${randomTheme}". Surprise me with its specific features and name.`
        };

        const result: FlowOutput = await generateMechaDesign(input);

        const mechaId = `mecha-${uuidv4()}`;
        const rarity = determineRarityFromAI(result.description, result.designPhilosophy);
        const coreClass = assignCoreClassFromAI(result.description);

        const newMecha: Mecha = {
          id: mechaId,
          name: result.botName,
          coreClass: coreClass,
          rarity: rarity,
          description: result.description,
          backstory: result.backstory,
          designPhilosophy: result.designPhilosophy,
          imageUrl: result.botImage,
          qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=MechaProfile::${mechaId}`,
          stats: {
            power: 40 + Math.floor(Math.random() * 21),
            armor: 40 + Math.floor(Math.random() * 21),
            speed: 40 + Math.floor(Math.random() * 21),
            syncRate: 40 + Math.floor(Math.random() * 21),
            luck: 30 + Math.floor(Math.random() * 41),
          },
          marketValue: getInitialMarketValueByRarity(rarity),
          battleHistory: [],
        };

        localStorage.setItem(LAST_FORGED_MECHA_KEY, JSON.stringify(newMecha));

        let allMechas: Mecha[] = [];
        const storedAllMechasRaw = localStorage.getItem(ALL_MECHAS_STORAGE_KEY);
        if (storedAllMechasRaw) {
          try { allMechas = JSON.parse(storedAllMechasRaw); } catch (e) { console.error("Error parsing allMechas", e); }
        }
        allMechas = upsertItemInList(newMecha, allMechas);
        localStorage.setItem(ALL_MECHAS_STORAGE_KEY, JSON.stringify(allMechas));

        let recentlyForged: Mecha[] = [];
        const storedRecentlyRaw = localStorage.getItem(RECENTLY_FORGED_MECHAS_KEY);
        if (storedRecentlyRaw) {
          try { recentlyForged = JSON.parse(storedRecentlyRaw); } catch (e) { console.error("Error parsing recentlyForgedMechas", e); }
        }
        recentlyForged = upsertItemInList(newMecha, recentlyForged);
        const trimmedRecentlyForged = recentlyForged.slice(0, MAX_RECENT_FORGED_LOG);
        localStorage.setItem(RECENTLY_FORGED_MECHAS_KEY, JSON.stringify(trimmedRecentlyForged));

        onMechaGenerated(newMecha);
        toast({
          title: "Random Mecha Forged!",
          description: `${newMecha.name} (${newMecha.rarity} ${newMecha.coreClass}) has come online.`,
        });
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred during random forge.";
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
          Let the AI surprise you with a unique Mecha design. Cost: <span className="font-bold text-accent">3 VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-accent/10 flex items-center justify-center border-4 border-accent/30 shadow-inner">
          <Sparkles className="h-16 w-16 text-accent opacity-70" />
        </div>
        <p className="text-muted-foreground text-sm">
          The HyperForge AI will construct a Mecha with random attributes, appearance, and backstory.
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
          Forge Random Mecha
          <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full border border-white/50" data-ai-hint="token currency" />
        </Button>
      </CardContent>
    </Card>
  );
}
