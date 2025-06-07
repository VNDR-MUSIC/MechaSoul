
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, UserRoundPlus } from 'lucide-react';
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
        
        const pilotId = crypto.randomUUID();
        const newPilot: Pilot = {
          id: pilotId,
          ...result,
          // voiceLines initially undefined
        };
        
        // Update recentlyForgedPilots log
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
        localStorage.setItem('lastForgedPilot', JSON.stringify(newPilot)); // Also update lastForgedPilot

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
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center"><UserRoundPlus className="mr-2 h-6 w-6 text-accent" />Random Pilot Recruitment</CardTitle>
        <CardDescription>
          Recruit a pilot with random traits and appearance. Cost: <span className="font-bold text-accent">3<Image src="https://indiemedia.llc/vsdlogo.jpg" alt="VSD Token" width={16} height={16} className="inline-block h-4 w-4 relative -top-px ml-0.5 mr-0.5" data-ai-hint="token currency" />VSD</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Find a skilled pilot for your Mecha! Each randomly generated pilot comes with a unique look, backstory, and species.
        </p>
        
        {error && (
          <div className="flex items-center gap-2 text-sm text-destructive p-3 bg-destructive/10 rounded-md">
            <AlertTriangle className="h-5 w-5" />
            <p>{error}</p>
          </div>
        )}

        <Button onClick={handleRandomForge} className="w-full text-lg py-6 bg-accent hover:bg-accent/90" disabled={isForging}>
          {isForging ? (
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          ) : (
            <Dices className="mr-2 h-6 w-6" />
          )}
          Recruit Random Pilot
        </Button>
      </CardContent>
    </Card>
  );
}
