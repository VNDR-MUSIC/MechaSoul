
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, UserRoundPlus, Users } from 'lucide-react'; // Added Users
import { generatePilot } from '@/lib/actions';
import type { Pilot, PilotGenerationInput, PilotGenerationOutput } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';

interface RandomPilotForgeSectionProps {
  onPilotGenerated: (pilot: Pilot) => void;
}

const randomPilotDescriptions = [
  "A battle-hardened veteran with a stoic demeanor and a cybernetic arm, GITS anime style.",
  "An enigmatic alien with glowing eyes and intricate facial markings, wearing advanced lightweight armor, GITS anime style.",
  "A rogue AI construct in a sleek humanoid chassis, displaying an unpredictable and curious personality, GITS anime style.",
  "A young, prodigy Human engineer with augmented reality goggles and a toolkit always at hand, GITS anime style.",
  "A stoic Alien Humanoid warrior from a remote planet, adorned with tribal tattoos and wielding an energy spear, GITS anime style."
];
const speciesOptions: PilotGenerationInput['speciesPreference'][] = ['Human', 'Alien Humanoid', 'AI Construct'];

const MAX_RECENT_PILOTS_LOG = 15;

export function RandomPilotForgeSection({ onPilotGenerated }: RandomPilotForgeSectionProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleRandomForge = () => {
    setError(null);
    startForgingTransition(async () => {
      try {
        const randomDescription = randomPilotDescriptions[Math.floor(Math.random() * randomPilotDescriptions.length)];
        const randomSpecies = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];

        const inputData: PilotGenerationInput = {
          pilotDescription: randomDescription,
          speciesPreference: randomSpecies,
        };

        const result: PilotGenerationOutput = await generatePilot(inputData);

        const pilotId = crypto.randomUUID(); // Reverted to crypto.randomUUID()
        const newPilot: Pilot = {
          id: pilotId,
          ...result,
        };

        let currentRecentlyForged: Pilot[] = [];
        const storedRecently = localStorage.getItem('recentlyForgedPilots');
        if (storedRecently) {
          try {
            currentRecentlyForged = JSON.parse(storedRecently) as Pilot[];
          } catch (e) { console.error("Error parsing recentlyForgedPilots from localStorage", e); }
        }
        currentRecentlyForged.unshift(newPilot);
        const uniqueRecentlyForged = currentRecentlyForged.filter((pilot, index, self) =>
          index === self.findIndex((p) => p.id === pilot.id)
        );
        const trimmedRecentlyForged = uniqueRecentlyForged.slice(0, MAX_RECENT_PILOTS_LOG);
        localStorage.setItem('recentlyForgedPilots', JSON.stringify(trimmedRecentlyForged));
        localStorage.setItem('lastForgedPilot', JSON.stringify(newPilot));

        onPilotGenerated(newPilot);
        toast({
          title: "Random Pilot Recruited!",
          description: `${newPilot.name} the ${newPilot.species} has joined your roster.`,
        });
      } catch (err) {
        const errorMessage = (err as Error).message || "An unknown error occurred during pilot generation.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Random Pilot Generation Failed",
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
          Recruit a pilot with random traits and appearance. Cost: <span className="font-bold text-accent">3 VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 text-center">
        <div className="w-32 h-32 mx-auto rounded-full bg-accent/10 flex items-center justify-center border-4 border-accent/30 shadow-inner">
          <Users className="h-16 w-16 text-accent opacity-70" />
        </div>
        <p className="text-muted-foreground text-sm">
          Find a skilled commander for your Mecha! Each randomly recruited Pilot comes with a unique GITS-style design, backstory, and species.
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
          <Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full border border-white/50" data-ai-hint="token currency" />
        </Button>
      </CardContent>
    </Card>
  );
}
