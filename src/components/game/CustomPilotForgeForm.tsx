
"use client";

import { useState, useTransition } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserPlus, AlertTriangle, Sparkles } from 'lucide-react';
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
const CUSTOM_PILOT_COST = 3; // VSD Lite

// List of forbidden keywords to prevent copyright infringement.
const forbiddenKeywords = [
    'goku', 'vegeta', 'luffy', 'naruto', 'ichigo', 'batman', 'superman', 
    'spider-man', 'iron man', 'captain america', 'master chief', 'kratos',
    'char aznable', 'amuro ray', 'spike spiegel', 'motoko kusanagi'
];


// Re-define enums for local Zod schema use
const SpeciesEnumOptions = ['Human', 'Alien Humanoid', 'AI Construct'] as const;
const PilotSexEnumOptions = ['Male', 'Female', 'Non-binary', 'Unspecified'] as const;

const formSchema = z.object({
  pilotDescription: z.string().min(10, "Description must be at least 10 characters.").max(500, "Description cannot exceed 500 characters."),
  pilotNameSuggestion: z.string().optional(),
  speciesPreference: z.enum([...SpeciesEnumOptions, 'Any']).default('Any'),
  sexPreference: z.enum([...PilotSexEnumOptions, 'Any']).default('Any'),
});

type CustomPilotForgeFormValues = z.infer<typeof formSchema>;

interface CustomPilotForgeFormProps {
  onPilotGenerated: (pilot: Pilot) => void;
}

const RECENTLY_FORGED_PILOTS_KEY = 'recentlyForgedPilots';
const LAST_FORGED_PILOT_KEY = 'lastForgedPilot';
const MAX_RECENT_PILOTS_LOG = 15;


export function CustomPilotForgeForm({ onPilotGenerated }: CustomPilotForgeFormProps) {
  const [isForging, startForgingTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, vsdLiteBalance, spendVsdLite } = useAuth();

  const form = useForm<CustomPilotForgeFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pilotDescription: '',
      pilotNameSuggestion: '',
      speciesPreference: 'Any',
      sexPreference: 'Any',
    },
  });

  const onSubmit: SubmitHandler<CustomPilotForgeFormValues> = async (data) => {
    setError(null);
    if (!user) {
      toast({ variant: "destructive", title: "Authentication Required", description: "Please sign in to design a Pilot." });
      setError("Authentication Required. Please sign in.");
      return;
    }

    if (vsdLiteBalance < CUSTOM_PILOT_COST) {
      toast({ variant: "destructive", title: "Insufficient VSD Lite", description: `You need ${CUSTOM_PILOT_COST} VSD Lite to custom design a Pilot. Your balance: ${vsdLiteBalance}.` });
      setError(`Insufficient VSD Lite. Required: ${CUSTOM_PILOT_COST}, Available: ${vsdLiteBalance}.`);
      return;
    }

    const combinedInput = `${data.pilotDescription.toLowerCase()} ${data.pilotNameSuggestion?.toLowerCase() || ''}`;
    const foundKeyword = forbiddenKeywords.find(keyword => combinedInput.includes(keyword));

    if (foundKeyword) {
        toast({
            variant: "destructive",
            title: "Originality Check",
            description: `Your prompt contains the term "${foundKeyword}". Please use original ideas and avoid copyrighted names.`,
            duration: 7000,
        });
        setError(`Please remove copyrighted terms like "${foundKeyword}" from your prompt and try again.`);
        return;
    }

    startForgingTransition(async () => {
      try {
        const spent = await spendVsdLite(CUSTOM_PILOT_COST);
        if (!spent) {
          setError("Failed to process VSD Lite transaction.");
          return;
        }

        // Convert form data into a natural language sentence.
        let naturalPrompt = `Core idea for the pilot: "${data.pilotDescription}".`;
        if (data.speciesPreference !== 'Any') {
          naturalPrompt += ` The preferred species is ${data.speciesPreference}.`;
        }
        if (data.sexPreference !== 'Any') {
          naturalPrompt += ` The preferred sex/gender is ${data.sexPreference}.`;
        }
        
        const inputData: PilotGenerationInput = {
          pilotDescription: naturalPrompt, // Use the combined natural language prompt
          pilotNameSuggestion: data.pilotNameSuggestion,
          // The AI will infer species/sex from the natural prompt now, but we can keep these as hints
          speciesPreference: data.speciesPreference as Species | 'Any', 
          sexPreference: data.sexPreference as PilotSex | 'Any',
        };

        const result: PilotGenerationOutput = await generatePilot(inputData);
        
        if (!result.name || !result.species || !result.sex || !result.pilotTrait) {
            throw new Error("AI failed to generate one or more required pilot attributes. Please try a different prompt.");
        }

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
            eventType: 'custom_pilot',
            amount: CUSTOM_PILOT_COST,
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
          title: "Pilot Designed & Saved to Cloud!",
          description: `${newPilotData.name} (${newPilotData.sex} ${newPilotData.species}) is ready. Boost: ${newPilotData.boostType !== 'None' ? '+' + newPilotData.boostAmount + ' ' + newPilotData.boostType : 'None'}. ${CUSTOM_PILOT_COST} VSD Lite spent.`,
        });
        form.reset();
      } catch (err) {
        const errorMessage = (err instanceof Error) ? err.message : "An unknown error occurred during pilot design.";
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Pilot Design Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <Card className="bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline text-2xl flex items-center"><UserPlus className="mr-2 h-6 w-6 text-accent" />Custom Pilot Design</CardTitle>
        <CardDescription>
          Provide a detailed profile for the AI to design your unique pilot, including their specialized trait and potential stat boost. Cost: 
          <span className="font-bold text-accent text-lg ml-1 flex items-center gap-1">
            {CUSTOM_PILOT_COST}
            <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={20} height={20} className="h-5 w-5 rounded-full" data-ai-hint="token currency"/>
            VSD Lite
          </span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <Label htmlFor="pilotNameSuggestion">Name Suggestion (Optional)</Label>
            <Input
              id="pilotNameSuggestion"
              placeholder="e.g., Captain Eva 'Nova' Rostova"
              {...form.register('pilotNameSuggestion')}
              disabled={isForging || !user}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="speciesPreference">Species Preference</Label>
              <Select
                value={form.watch('speciesPreference')}
                onValueChange={(value) => form.setValue('speciesPreference', value as CustomPilotForgeFormValues['speciesPreference'])}
                disabled={isForging || !user}
              >
                <SelectTrigger id="speciesPreference">
                  <SelectValue placeholder="Select Species" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Any">Any (Let AI Choose)</SelectItem>
                  {SpeciesEnumOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="sexPreference">Sex/Gender Preference</Label>
              <Select
                value={form.watch('sexPreference')}
                onValueChange={(value) => form.setValue('sexPreference', value as CustomPilotForgeFormValues['sexPreference'])}
                disabled={isForging || !user}
              >
                <SelectTrigger id="sexPreference">
                  <SelectValue placeholder="Select Sex/Gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Any">Any (Let AI Choose)</SelectItem>
                  {PilotSexEnumOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="pilotDescription">Pilot Profile & Persona</Label>
            <p className="text-sm text-muted-foreground mb-2">
              Describe your pilot's appearance, personality, background, or any key characteristics. The AI will use this to craft their full profile, trait, and stat boost.
            </p>
            <Textarea
              id="pilotDescription"
              placeholder="e.g., A stoic veteran Human pilot with cybernetic eyes, known for her calm under pressure and unmatched tactical skills. Prefers long-range engagements and specializes in enhancing Mecha Armor."
              {...form.register('pilotDescription')}
              className="min-h-[120px] text-base"
              disabled={isForging || !user}
            />
            {form.formState.errors.pilotDescription && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.pilotDescription.message}</p>
            )}
          </div>

          {error && (
            <div className="flex items-center gap-2 text-sm text-destructive p-3 bg-destructive/10 rounded-md">
              <AlertTriangle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          )}
          {!user && (
            <div className="flex items-center gap-2 text-sm text-orange-500 p-3 bg-orange-500/10 rounded-md border border-orange-500/30">
              <AlertTriangle className="h-5 w-5" />
              <p>Please sign in to use Custom Pilot Design.</p>
            </div>
          )}

          <Button type="submit" className="w-full text-lg py-6 bg-primary hover:bg-primary/90" disabled={isForging || !user}>
            {isForging ? (
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-6 w-6" />
            )}
            Design for {CUSTOM_PILOT_COST}
            <Image src="https://i.ibb.co/Kpg55CcY/Adobe-Express-20250422-1254090-1.png" alt="VSD Token" width={24} height={24} className="ml-2 h-6 w-6 rounded-full" data-ai-hint="token currency" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
