
"use client";

import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Dices, AlertTriangle, UserRoundPlus, Users } from 'lucide-react';
import { generatePilot } from '@/lib/actions';
import { logRevenueEvent } from '@/lib/revenue-actions';
import type { Pilot, PilotGenerationInput, PilotGenerationOutput, Species, PilotSex } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import Image from 'next/image';
import { db } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '@/contexts/AuthContext';
import { v4 as uuidv4 } from 'uuid';

const PILOT_COLLECTION_NAME = 'mechasoulv1p_db_pilots';
const RANDOM_PILOT_COST = 1; // VSD Lite

interface RandomPilotForgeSectionProps {
  onPilotGenerated: (pilot: Pilot) => void;
}

// Ensure a diverse random selection by excluding 'Any' and 'Unspecified'
const speciesOptions: Species[] = ['Human', 'Alien Humanoid', 'AI Construct'];
const sexOptions: PilotSex[] = ['Male', 'Female', 'Non-binary'];

const randomPilotThemes = [
  "A grizzled veteran with a hidden past, known for enhancing Mecha defenses.",
  "A young prodigy eager to prove themselves, specializing in boosting Mecha speed.",
  "An enigmatic alien with unique sensory abilities, capable of increasing Mecha's luck factor.",
  "A logical AI construct seeking to understand human emotion, focusing on optimizing Mecha power output.",
  "A charismatic leader who inspires their squad, slightly improving overall Mecha sync rate.",
  "A former corporate spy who defected, bringing knowledge of armor-penetrating tactics.",
  "An underground pit-fighter who relies on pure aggression and boosts Mecha Power.",
  "A zen-like monk who syncs perfectly with their Mecha, granting a large SyncRate bonus.",
  "A gambler who lives for the thrill of battle, giving a massive but unpredictable Luck boost.",
  "A brilliant but eccentric engineer who can push Mechas beyond their speed limits.",
  "A noble from a fallen house, fighting to restore their family's honor, with a focus on Armor.",
  "A cybernetically enhanced courier who values Speed above all else.",
  "An AI that was once a ship's navigator, granting it a high SyncRate with Mecha systems.",
  "An alien diplomat forced into combat, whose unique physiology grants a strange Luck advantage.",
  "A grizzled cargo hauler who has seen it all and knows how to keep their Mecha armored and running."
];

const RECENTLY_FORGED_PILOTS_KEY = 'recentlyForgedPilots';
const LAST_FORGED_PILOT_KEY = 'lastForgedPilot';
const MAX_RECENT_PILOTS_LOG = 15;


export function RandomPilotForgeSection({ onPilotGenerated }: RandomPilotForgeSectionProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, vsdLiteBalance, spendVsdLite } = useAuth();

  const handleRandomForge = () => {
    setError(null);
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please sign in to recruit a Pilot." });
      setError("Authentication Required. Please sign in.");
      return;
    }

    if (vsdLiteBalance < RANDOM_PILOT_COST) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${RANDOM_PILOT_COST} VSD Lite for Random Recruitment. Your balance: ${vsdLiteBalance}.` });
      setError(`Insufficient VSD Lite. Required: ${RANDOM_PILOT_COST}, Available: ${vsdLiteBalance}.`);
      return;
    }

    startForgingTransition(async () => {
      try {
        const spent = await spendVsdLite(RANDOM_PILOT_COST);
        if (!spent) {
          setError("Failed to process VSD Lite transaction.");
          return;
        }

        const randomSpeciesPref = speciesOptions[Math.floor(Math.random() * speciesOptions.length)];
        const randomSexPref = sexOptions[Math.floor(Math.random() * sexOptions.length)];
        const randomTheme = randomPilotThemes[Math.floor(Math.random() * randomPilotThemes.length)];

        const inputData: PilotGenerationInput = {
          pilotDescription: `Generate a random pilot based on the theme: "${randomTheme}". Surprise me. Their trait should hint at a stat boost.`,
          speciesPreference: randomSpeciesPref,
          sexPreference: randomSexPref,
        };

        const result: PilotGenerationOutput = await generatePilot(inputData);
        
        // This part needs to be updated to save to the database
        const pilotId = `pilot-${uuidv4()}`;
        
        const newPilotData: Omit<Pilot, 'createdAt' | 'updatedAt'> = {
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
          userId: user.uid,
        };

        const pilotToSave = {
          ...newPilotData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        
        const pilotDocRef = doc(db, PILOT_COLLECTION_NAME, pilotId);
        await setDoc(pilotDocRef, pilotToSave);
        
        await logRevenueEvent({
            userId: user.uid,
            eventType: 'random_pilot',
            amount: RANDOM_PILOT_COST,
            details: `Pilot: ${newPilotData.name} (${newPilotData.id})`,
        });

        localStorage.setItem(LAST_FORGED_PILOT_KEY, JSON.stringify(newPilotData));
        let recentlyForged: Pilot[] = [];
        const storedRecentlyRaw = localStorage.getItem(RECENTLY_FORGED_PILOTS_KEY);
        if (storedRecentlyRaw) {
          try { recentlyForged = JSON.parse(storedRecentlyRaw); } catch (e) { /* ignore */ }
        }
        recentlyForged.unshift(newPilotData as Pilot);
        localStorage.setItem(RECENTLY_FORGED_PILOTS_KEY, JSON.stringify(recentlyForged.slice(0, MAX_RECENT_PILOTS_LOG)));

        onPilotGenerated(newPilotData as Pilot);
        toast({
          title: "Random Pilot Recruited & Saved to Cloud!",
          description: `${newPilotData.name} (${newPilotData.sex} ${newPilotData.species}) has answered the call. Boost: ${newPilotData.boostType !== 'None' ? '+' + newPilotData.boostAmount + ' ' + newPilotData.boostType : 'None'}. ${RANDOM_PILOT_COST} VSD Lite spent.`,
        });
      } catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "An unknown error occurred during random pilot recruitment.";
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
          Let the AI find a unique pilot for your roster. Cost: 
          <span className="font-bold text-accent text-lg ml-1 flex items-center gap-1">
            {RANDOM_PILOT_COST}
            <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={20} height={20} className="h-5 w-5 rounded-full" data-ai-hint="token currency"/>
            VSD Lite
          </span>.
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
        {!user && (
            <div className="flex items-center gap-2 text-sm text-orange-500 p-3 bg-orange-500/10 rounded-md border border-orange-500/30">
              <AlertTriangle className="h-5 w-5" />
              <p>Please sign in to use Random Recruitment.</p>
            </div>
          )}

        <Button
          onClick={handleRandomForge}
          size="lg"
          className="w-full text-lg py-7 bg-gradient-to-r from-accent via-purple-600 to-pink-600 text-white shadow-lg hover:shadow-xl hover:from-accent/90 hover:via-purple-600/90 hover:to-pink-600/90 transform hover:scale-105 transition-all duration-300"
          disabled={isForging || !user}
        >
          {isForging ? (
            <Loader2 className="mr-2 h-6 w-6 animate-spin" />
          ) : (
            <Dices className="mr-2 h-6 w-6" />
          )}
          Recruit for {RANDOM_PILOT_COST}
          <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full" data-ai-hint="token currency"/>
        </Button>
      </CardContent>
    </Card>
  );
}

    