
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, UserRoundPlus, Users } from 'lucide-react';
import { generatePilot } from '@/lib/actions';
import type { Pilot, PilotGenerationInput, PilotGenerationOutput, Species, PilotSex, StatBoostType } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

interface RandomPilotForgeSectionProps {
  onPilotGenerated: (pilot: Pilot) => void;
}

const speciesOptions: (Species | 'Any')[] = ['Human', 'Alien Humanoid', 'AI Construct', 'Any'];
const sexOptions: (PilotSex | 'Any')[] = ['Male', 'Female', 'Non-binary', 'Unspecified', 'Any'];

const randomPilotThemes = [
  "A grizzled veteran with a hidden past, known for enhancing Mecha defenses.",
  "A young prodigy eager to prove themselves, specializing in boosting Mecha speed.",
  "An enigmatic alien with unique sensory abilities, capable of increasing Mecha's luck factor.",
  "A logical AI construct seeking to understand human emotion, focusing on optimizing Mecha power output.",
  "A charismatic leader who inspires their squad, slightly improving overall Mecha sync rate."
];

const RECENTLY_FORGED_PILOTS_KEY = 'recentlyForgedPilots';
const ALL_PILOTS_STORAGE_KEY = 'mechasoul_allPilots';
const LAST_FORGED_PILOT_KEY = 'lastForgedPilot';
const MAX_RECENT_PILOTS_LOG = 15;

const upsertItemInList = <T extends { id: string }>(item: T, list: T[]): T[] => {
  const existingIndex = list.findIndex(i => i.id === item.id);
  if (existingIndex > -1) {
    list[existingIndex] = item;
  } else {
    list.unshift(item);
  }
  return list;
};

export function RandomPilotForgeSection({ onPilotGenerated }: RandomPilotForgeSectionProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleRandomForge = () => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const randomSpeciesPref = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];
        const randomSexPref = sexOptions[Math.floor(Math.random() * sexOptions.length)];
        const randomTheme = randomPilotThemes[Math.floor(Math.random() * randomPilotThemes.length)];

        const inputData: PilotGenerationInput = {
          pilotDescription: `Generate a random pilot based on the theme: "${randomTheme}". Surprise me. Their trait should hint at a stat boost.`,
          speciesPreference: randomSpeciesPref,
          sexPreference: randomSexPref,
        };

        const result: PilotGenerationOutput = await generatePilot(inputData);

        const pilotId = `pilot-${Date.now().toString()}-${Math.random().toString(36).substring(2, 7)}`;
        const newPilot: Pilot = {
          id: pilotId,
          name: result.name,
          species: result.species,
          sex: result.sex,
          avatarUrl: result.avatarUrl,
          backstory: result.backstory,
          pronouns: result.pronouns,
          pilotTrait: result.pilotTrait,
          boostType: result.boostType || 'None',
          boostAmount: result.boostAmount || 0,
          assignedMechaId: null,
          lastPilotedTimestamp: null,
          lastPilotedMechaId: null,
        };

        localStorage.setItem(LAST_FORGED_PILOT_KEY, JSON.stringify(newPilot));

        let allPilots: Pilot[] = [];
        const storedAllPilotsRaw = localStorage.getItem(ALL_PILOTS_STORAGE_KEY);
        if (storedAllPilotsRaw) {
          try { allPilots = JSON.parse(storedAllPilotsRaw); } catch (e) { console.error("Error parsing allPilots", e); }
        }
        allPilots = upsertItemInList(newPilot, allPilots);
        localStorage.setItem(ALL_PILOTS_STORAGE_KEY, JSON.stringify(allPilots));


        let recentlyForged: Pilot[] = [];
        const storedRecentlyRaw = localStorage.getItem(RECENTLY_FORGED_PILOTS_KEY);
        if (storedRecentlyRaw) {
          try { recentlyForged = JSON.parse(storedRecentlyRaw); } catch (e) { console.error("Error parsing recentlyForgedPilots", e); }
        }
        recentlyForged = upsertItemInList(newPilot, recentlyForged);
        const trimmedRecentlyForged = recentlyForged.slice(0, MAX_RECENT_PILOTS_LOG);
        localStorage.setItem(RECENTLY_FORGED_PILOTS_KEY, JSON.stringify(trimmedRecentlyForged));

        onPilotGenerated(newPilot);
        toast({
          title: "Random Pilot Recruited!",
          description: `${newPilot.name} (${newPilot.sex} ${newPilot.species}) has answered the call. Boost: ${newPilot.boostType !== 'None' ? '+' + newPilot.boostAmount + ' ' + newPilot.boostType : 'None'}`,
        });
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred during random pilot recruitment.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Random Recruitment Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm shadow-lg hover:shadow-accent/20 transition-shadow duration-300">
      <CardHeader className="pb-4">
        <CardTitle className="font-headline text-2xl flex items-center">
          <UserRoundPlus className="mr-3 h-7 w-7 text-accent" />
          Random Pilot Recruitment
        </CardTitle>
        <CardDescription>
          Let the AI find a unique pilot for your roster. Cost: <span className="font-bold text-accent">1 VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-accent/10 flex items-center justify-center border-4 border-accent/30 shadow-inner">
          <Users className="h-16 w-16 text-accent opacity-70" />
        </div>
        <p className="text-muted-foreground text-sm">
          The AI will generate a pilot with a unique name, species, sex/gender, appearance, trait, stat boost, and backstory.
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
          Recruit Random Pilot
          <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full border border-white/50" data-ai-hint="token currency"/>
        </Button>
      </CardContent>
    </Card>
  );
}
